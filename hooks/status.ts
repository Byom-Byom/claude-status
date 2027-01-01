import { atom, read, update } from 'claude-code'
import type { EngineInterface, TurnUsage } from 'claude-code'

import type { Band } from '../types'
import { agentsOf, cacheOf, contextOf, limitsOf, nextAppReadings, nextBatch, readingsOfApp, reopenedCache, summaryFileOf, summaryOf } from './figures'
import type { Batch, Cache, Readings, Reopened, SummaryFile } from './figures'
import { LONG_CACHE, LONG_TOKENS, MINUTE, SECOND, SUMMARY_BLOCKED_FROM, SUMMARY_CHECK_EVERY, SUMMARY_LEFT, SUMMARY_TOKENS_MIN } from './numbers'
import { asked } from './usage'
import { wordsOf } from './words'

const bandAt = atom({ plugin: 'byom-status', key: 'band' } as const, null, { shape: 'band-4' })
const batchAt = atom({ plugin: 'byom-status', key: 'batch' } as const, null, { shape: 'batch-2' })

type Talk = {
  id: string
  frame: { max: number; compactAt: number | null; guides: number; system: number } | null
  needsFrame: boolean
  isCompacted: boolean
  window?: number
  cache?: Cache
  answeredAt?: number
  summaryFile?: SummaryFile
  summaryCheckAt: number
  workAt: number
  readShare?: number
  agentTokens: { key: string; sum: number }
}
const newTalk = (id: string): Talk => ({ id, frame: null, needsFrame: true, isCompacted: false, summaryCheckAt: 0, workAt: 0, agentTokens: { key: '', sum: 0 } })
let talk = newTalk('')
let reopened: Reopened | undefined
let isFirstBatch = true
let isWorkAsked = false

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

async function readAgents($: EngineInterface, now: number): Promise<Batch> {
  const held = await read($, batchAt)
  const before: Batch = held?.session === talk.id ? held : { since: now, agents: [], past: [] }
  const list = await $.agent.list().catch(() => null)
  if (!list) return before
  const seen = list.map(one => ({
    id: one.id, model: one.model ?? '', effort: String(one.effort ?? one.lastRequest?.effort ?? ''), task: one.description,
    startedAt: one.startTime, tokens: one.tokenCount,
    isActive: one.status === 'pending' || one.status === 'running' || one.status === 'waiting',
    ...(one.status === 'failed' ? { end: 'failed' as const } : one.status === 'killed' ? { end: 'stopped' as const } : {}),
  }))
  const isReopened = isFirstBatch && seen.length === 0 && before.agents.length > 0
  isFirstBatch = false
  const batch = { session: talk.id, ...nextBatch(before, seen, now, { workAt: talk.workAt, isReopened }) }
  if (JSON.stringify(batch) !== JSON.stringify(held)) await update($, batchAt, () => batch, { lasts: 'transcript' }).catch(() => {})
  return batch
}

async function readSummaryFile($: EngineInterface, answeredAt: number, now: number): Promise<SummaryFile> {
  const { transcriptPath } = await $.session.info()
  if (!transcriptPath.endsWith('.jsonl')) return 'none'
  const path = `${transcriptPath.slice(0, -'.jsonl'.length)}/precompact.json`
  return (await $.fs.exists(path)) ? summaryFileOf(await $.fs.read(path), talk.id, answeredAt, now) : 'none'
}

async function checkSummary($: EngineInterface, answeredAt: number, now: number) {
  const passed = now - answeredAt
  if (passed < LONG_CACHE - SUMMARY_LEFT || talk.summaryFile === 'made' || now < talk.summaryCheckAt) return
  if (talk.summaryFile && talk.summaryCheckAt > answeredAt + LONG_CACHE + MINUTE) return
  talk.summaryCheckAt = now + SUMMARY_CHECK_EVERY
  const mine = talk
  const before = mine.answeredAt
  const file = await readSummaryFile($, answeredAt, now).catch(() => 'unknown' as const)
  if (mine.answeredAt === before) mine.summaryFile = file
}

export async function refresh($: EngineInterface, now: number, isEnglish: boolean) {
  const id = await $.session.id()
  if (id !== talk.id) talk = newTalk(id)
  const usage = await $.session.usage()
  app = nextAppReadings(app, readingsOfApp(usage.rateLimits, isFirstRead ? 0 : now), now)
  isFirstRead = false
  const { tokens } = usage.context
  if (tokens !== undefined) talk.isCompacted = false
  if (usage.context.window !== talk.window) {
    talk.window = usage.context.window
    talk.needsFrame = true
  }
  if (talk.needsFrame) {
    talk.needsFrame = false
    await readSettings($).catch(() => {})
    void readFrame($).catch(() => {})
  }
  const batch = await readAgents($, now).catch(() => ({ agents: [], past: [] }))
  const { agents } = batch
  const key = [Math.floor(now / MINUTE), agents.length, agents.filter(one => one.endedAt === null).length].join()
  if (key !== talk.agentTokens.key) talk.agentTokens = { key, sum: agents.reduce((sum, one) => sum + one.tokens, 0) }

  const w = wordsOf(isEnglish)
  const limits = limitsOf(w, app, asked, now)
  const cache = usage.promptCache
  const before = !cache && reopened?.session === id ? reopened : undefined
  if (cache?.expiresAt !== undefined) talk.cache = { ttl: cache.ttl, expiresAt: cache.expiresAt }
  else if (before) talk.cache = reopenedCache(before, limits.week !== undefined)
  const isTarget = canSummarize && talk.cache?.ttl === '1h' && tokens !== undefined && tokens >= summaryFrom
  const answeredAt = before?.lastAt ?? talk.answeredAt ?? (talk.cache ? talk.cache.expiresAt - LONG_CACHE : now)
  if (isTarget) await checkSummary($, answeredAt, now)
  const isReopened = before !== undefined
  const isSummaryBlocked = (limits.week?.percent ?? 0) >= SUMMARY_BLOCKED_FROM
  const band: Band = {
    isEnglish,
    limits,
    agent: agentsOf(w, batch, talk.agentTokens.sum, now),
    cache: cacheOf(w, {
      tokens, ...talk.cache, isWarm: cache ? cache.isWarm : talk.cache !== undefined && talk.cache.expiresAt > now, isSummaryOff: !canSummarize, readShare: talk.readShare,
      isReopened, isSummaryBlocked, summary: summaryOf({ isTarget, isReopened, isBlocked: isSummaryBlocked, file: talk.summaryFile, passed: now - answeredAt }),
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

export function noteReopened(session: string, seconds: number, isExpired: boolean, now: number) {
  reopened = { session, lastAt: now - seconds * SECOND, openedAt: now, isExpired }
}

export function notePrompt(isPerson: boolean, isDuringTurn: boolean) {
  if (isPerson) isWorkAsked = true
  else if (!isDuringTurn) isWorkAsked = false
}

export function noteTurnStart(now: number) {
  if (isWorkAsked) talk.workAt = now
  isWorkAsked = false
}

export function noteAnswer(now: number) {
  talk.answeredAt = now
  talk.summaryFile = undefined
  talk.summaryCheckAt = 0
}

export function noteReadShare(usage: TurnUsage) {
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
    isEnglish, limits: {}, agent: agentsOf(w, { agents: [], past: [] }, 0, 0), cache: cacheOf(w, { isWarm: false, isSummaryOff: false }, 0),
    context: contextOf(w, { isCompacted: false, max: 1_000_000 }),
  }
}

export async function readBand($: EngineInterface, isEnglish: boolean) {
  return (await read($, bandAt)) ?? emptyBand(isEnglish)
}
