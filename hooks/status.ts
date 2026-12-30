import { atom, read, update } from 'claude-code'
import type { EngineInterface, TurnUsage } from 'claude-code'

import type { AgentRow, Band } from '../types'
import { agentsOf, cacheOf, contextOf, limitsOf, nextAppReadings, nextBatch, readingsOfApp } from './figures'
import type { Readings } from './figures'
import { LONG_TOKENS, MINUTE, SUMMARY_BLOCKED_FROM, SUMMARY_LEFT, SUMMARY_TOKENS_MIN } from './numbers'
import { asked } from './usage'
import { wordsOf } from './words'

const bandAt = atom({ plugin: 'byom-status', key: 'band' } as const, null, { shape: 'band-4' })
const batchAt = atom({ plugin: 'byom-status', key: 'batch' } as const, null, { shape: 'batch-1' })

type Talk = {
  id: string
  frame: { max: number; compactAt: number | null; guides: number; system: number } | null
  needsFrame: boolean
  isCompacted: boolean
  cache?: { ttl: '5m' | '1h'; expiresAt: number }
  isSummaryBlocked?: boolean
  readShare?: number
  agentTokens: { key: string; sum: number }
}
const newTalk = (id: string): Talk => ({ id, frame: null, needsFrame: true, isCompacted: false, agentTokens: { key: '', sum: 0 } })
let talk = newTalk('')

let canSummarize = false
let summaryFrom = LONG_TOKENS
let app: Readings = {}
let isFirstRead = true
let drawnBand = ''

async function readSettings($: EngineInterface) {
  const settings = (await $.settings.read()) as Record<string, unknown>
  const from = Number(await $.env.get('CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS'))
  const off = await $.env.get('DISABLE_AUTO_COMPACT')
  summaryFrom = from > 0 ? Math.max(SUMMARY_TOKENS_MIN, from) : LONG_TOKENS
  canSummarize = !/^(1|true|yes|on)$/i.test(off ?? '')
    && ['idleCompaction', 'autoCompactEnabled', 'precomputeCompactionEnabled'].every(key => settings[key] !== false)
}

async function readFrame($: EngineInterface) {
  const mine = talk
  const { context } = await $.session.usage({ breakdown: 'summary' })
  const { breakdown } = context
  if (!breakdown) return
  const used = breakdown.categories.filter(row => row.kind === 'used')
  const sum = (rows: typeof used) => rows.reduce((total, row) => total + row.tokens, 0)
  const isOn = breakdown.isAutoCompactEnabled && breakdown.autoCompactThreshold !== undefined
  mine.frame = {
    max: isOn ? breakdown.rawMaxTokens : context.window,
    compactAt: isOn ? breakdown.autoCompactThreshold! : null,
    guides: sum(used.filter(row => row.id === 'memory_files')),
    system: sum(used.filter(row => row.id !== 'memory_files' && row.id !== 'messages')),
  }
}

async function readAgents($: EngineInterface, now: number): Promise<AgentRow[]> {
  const list = await $.agent.list()
  const held = await read($, batchAt)
  const before = held?.session === talk.id ? held.agents : []
  const seen = list.map(one => ({
    id: one.id, model: one.model ?? '', effort: String(one.effort ?? one.lastRequest?.effort ?? ''), task: one.description,
    startedAt: one.startTime, tokens: one.tokenCount,
    isActive: one.status === 'pending' || one.status === 'running' || one.status === 'waiting',
  }))
  const agents = nextBatch(before, seen, now)
  if (JSON.stringify(agents) !== JSON.stringify(before)) await update($, batchAt, () => ({ session: talk.id, agents }))
  return agents
}

export async function refresh($: EngineInterface, now: number, isEnglish: boolean) {
  const id = await $.session.id()
  if (id !== talk.id) talk = newTalk(id)
  const usage = await $.session.usage()
  app = nextAppReadings(app, readingsOfApp(usage.rateLimits, isFirstRead ? 0 : now), now)
  isFirstRead = false
  const { tokens } = usage.context
  if (tokens !== undefined) talk.isCompacted = false
  if (talk.needsFrame) {
    talk.needsFrame = false
    await readSettings($).catch(() => {})
    void readFrame($).catch(() => {})
  }
  const agents = await readAgents($, now).catch(() => [])
  const key = [Math.floor(now / MINUTE), agents.length, agents.filter(one => one.endedAt === null).length].join()
  if (key !== talk.agentTokens.key) talk.agentTokens = { key, sum: agents.reduce((sum, one) => sum + one.tokens, 0) }

  const w = wordsOf(isEnglish)
  const cache = usage.promptCache
  if (cache?.expiresAt !== undefined) talk.cache = { ttl: cache.ttl, expiresAt: cache.expiresAt }
  const limits = limitsOf(w, app, asked, now)
  const isSummaryDue = !cache?.isWarm || (talk.cache !== undefined && talk.cache.expiresAt - now <= SUMMARY_LEFT)
  if (limits.week && (!isSummaryDue || talk.isSummaryBlocked === undefined)) talk.isSummaryBlocked = limits.week.percent >= SUMMARY_BLOCKED_FROM
  const band: Band = {
    isEnglish,
    limits,
    agent: agentsOf(w, agents, talk.agentTokens.sum, now),
    cache: cacheOf(w, {
      tokens, ...talk.cache, isWarm: cache?.isWarm ?? false,
      hasSummary: canSummarize && tokens !== undefined && tokens >= summaryFrom, isSummaryBlocked: talk.isSummaryBlocked, isSummaryOff: !canSummarize, readShare: talk.readShare,
    }, now),
    context: contextOf(w, {
      tokens, isCompacted: talk.isCompacted, max: talk.frame?.max ?? usage.context.window,
      compactAt: talk.frame?.compactAt, guides: talk.frame?.guides, system: talk.frame?.system,
    }),
  }
  const next = JSON.stringify(band)
  if (next === drawnBand) return
  drawnBand = next
  await update($, bandAt, () => band)
}

export function noteStep(usage: TurnUsage) {
  const { input_tokens, cache_read_input_tokens, cache_creation_input_tokens } = usage
  const all = input_tokens + cache_read_input_tokens + cache_creation_input_tokens
  if (all > 0) talk.readShare = Math.floor((cache_read_input_tokens / all) * 100)
}

export function noteTurnEnd() {
  talk.needsFrame = true
}

export function noteCompaction() {
  talk.isCompacted = true
  talk.needsFrame = true
  talk.readShare = undefined
}

function emptyBand(isEnglish: boolean): Band {
  const w = wordsOf(isEnglish)
  return {
    isEnglish, limits: {}, agent: agentsOf(w, [], 0, 0), cache: cacheOf(w, { isWarm: false, hasSummary: false, isSummaryOff: false }, 0),
    context: contextOf(w, { isCompacted: false, max: 1_000_000 }),
  }
}

export async function readBand($: EngineInterface, isEnglish: boolean) {
  return (await read($, bandAt)) ?? emptyBand(isEnglish)
}
