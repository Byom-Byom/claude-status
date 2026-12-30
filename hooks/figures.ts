import type { AgentRow, Card, CardRow, Cell, Limits, Tone } from '../types'
import {
  CARD_AGENTS_MAX, COMPACT_ORANGE, COMPACT_RED, DIAL_PARTS_MAX, EXPIRY_SOON_LEFT, LIMIT_ORANGE, LIMIT_RED, LONG_CACHE, LONG_TOKENS, MINUTE,
  RECOMMENDED_TOKENS, SESSION_LENGTH, SESSION_PACE_AFTER, SHORT_CACHE, SHORT_CACHE_SOON_LEFT, SUMMARY_BLOCKED_FROM, SUMMARY_LEFT, WEEK_LENGTH, WEEK_PACE_AFTER,
} from './numbers'
import { clean, clock, day, kilo, kiloFine, shortSpan, span } from './words'
import type { Words } from './words'

const recordOf = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
const numberOf = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : undefined)

export type Reading = { percent: number; resetsAt: number; at: number }
export type Readings = { session?: Reading; week?: Reading; scoped?: Reading & { name: string } }

const readingOf = (percent: unknown, resetsAt: unknown, at: number): Reading | undefined => {
  const share = numberOf(percent)
  if (share === undefined) return undefined
  const reset = typeof resetsAt === 'string' ? Date.parse(resetsAt) : numberOf(resetsAt)
  return { percent: Math.max(0, Math.min(100, Math.round(share))), resetsAt: reset || 0, at }
}

export function readingsOfUsage(body: unknown, at: number): Readings | undefined {
  const { limits } = recordOf(body)
  if (!Array.isArray(limits)) return undefined
  const rows = limits.map(recordOf)
  const rowOf = (kind: string) => {
    const row = rows.find(one => one.kind === kind)
    return row && readingOf(row.percent, row.resets_at, at)
  }
  const scoped = rows
    .filter(row => row.kind === 'weekly_scoped')
    .flatMap(row => {
      const name = clean(recordOf(recordOf(row.scope).model).display_name, 12)
      const reading = readingOf(row.percent, row.resets_at, at)
      return name && reading ? [{ ...reading, name }] : []
    })
  return { session: rowOf('session'), week: rowOf('weekly_all'), scoped: scoped.find(row => /fable/i.test(row.name)) ?? scoped[0] }
}

export function checkedReadings(value: unknown): Readings {
  const held = recordOf(value)
  const one = (key: string) => {
    const row = recordOf(held[key])
    return readingOf(row.percent, row.resetsAt, numberOf(row.at) ?? 0)
  }
  const scoped = one('scoped')
  const name = clean(recordOf(held.scoped).name, 12)
  return { session: one('session'), week: one('week'), scoped: scoped && name ? { ...scoped, name } : undefined }
}

export function readingsOfApp(rows: readonly { kind: string; percentUsed: number; resetsAt?: string }[], at: number): Readings {
  const rowOf = (kind: string) => {
    const row = rows.find(one => one.kind === kind)
    return row && readingOf(row.percentUsed, row.resetsAt, at)
  }
  return { session: rowOf('five_hour'), week: rowOf('seven_day') }
}

export function nextAppReadings(held: Readings, fresh: Readings, now: number): Readings {
  if (!fresh.session && !fresh.week) return held
  if (!fresh.session && held.session && held.session.resetsAt > now) return held
  const keep = (a?: Reading, b?: Reading) => (a && b && a.percent === b.percent && isSameWindow(a, b) ? a : b)
  return { session: keep(held.session, fresh.session), week: keep(held.week, fresh.week) }
}

const isSameWindow = (a: Reading, b: Reading) => Math.abs(a.resetsAt - b.resetsAt) <= MINUTE

const newer = (a?: Reading, b?: Reading) => {
  if (!a || !b) return a ?? b
  if (isSameWindow(a, b)) return a.at >= b.at ? a : b
  return a.resetsAt > b.resetsAt ? a : b
}

export const limitTone = (percent: number): Tone => (percent >= LIMIT_RED ? 'red' : percent >= LIMIT_ORANGE ? 'orange' : 'plain')

function paceRow(w: Words, reading: Reading, length: number, wait: number, now: number, tell: (ms: number) => string): CardRow[] {
  const minute = Math.floor(now / MINUTE) * MINUTE
  const elapsed = minute - (reading.resetsAt - length)
  if (elapsed < wait) return []
  if (reading.percent >= 100) return [{ label: w.pace, value: w.spent }]
  const runsOut = reading.percent > 0 ? minute + (elapsed * (100 - reading.percent)) / reading.percent : Infinity
  return [{ label: w.pace, value: runsOut >= reading.resetsAt ? w.enough : w.runsOut(tell(runsOut)) }]
}

export function limitsOf(w: Words, app: Readings, asked: Readings, now: number): Limits {
  const settle = <R extends Reading>(reading: R | undefined): R | undefined =>
    reading && reading.resetsAt > 0 && reading.resetsAt <= now ? { ...reading, percent: 0, resetsAt: 0 } : reading
  const session = settle(newer(app.session, asked.session))
  const week = settle(newer(app.week, asked.week))
  const scoped = settle(asked.scoped)
  const timeRows = (reading: Reading, tell: (ms: number) => string): CardRow[] =>
    reading.resetsAt ? [{ label: w.reset, value: tell(reading.resetsAt) }, { label: w.left, value: span(w, reading.resetsAt - now) }] : []
  const dayClock = (ms: number) => `${day(w, ms)} ${clock(ms)}`
  const weekNote = (reading: Reading) => (reading.resetsAt ? w.resetsAt(dayClock(reading.resetsAt)) : '')
  const left = session?.resetsAt ? shortSpan(session.resetsAt - now) : ''
  return {
    scoped: week && scoped && { name: scoped.name, percent: scoped.percent, note: weekNote(scoped) },
    week: week && {
      percent: week.percent,
      note: weekNote(week),
      card: {
        title: w.weekTitle,
        side: `${week.percent}%`,
        rows: [
          ...(scoped ? [{ label: scoped.name, value: `${scoped.percent}%` }] : []),
          ...timeRows(week, dayClock),
          ...(week.resetsAt ? paceRow(w, week, WEEK_LENGTH, WEEK_PACE_AFTER, now, ms => day(w, ms)) : []),
        ],
      },
    },
    session: session && {
      percent: session.percent,
      left,
      note: left && w.resetsIn(left),
      card: {
        title: w.sessionTitle,
        side: `${session.percent}%`,
        rows: [...timeRows(session, clock), ...(session.resetsAt ? paceRow(w, session, SESSION_LENGTH, SESSION_PACE_AFTER, now, clock) : [])],
      },
    },
  }
}

export type CacheFacts = {
  tokens?: number
  ttl?: '5m' | '1h'
  expiresAt?: number
  isWarm: boolean
  hasSummary: boolean
  isSummaryBlocked?: boolean
  isSummaryOff: boolean
  readShare?: number
}

export function cacheOf(w: Words, facts: CacheFacts, now: number): Cell {
  const { tokens, ttl, expiresAt } = facts
  const cell = (dial: Partial<Cell['dial']>, value: string, tone: Tone, name: string, card: Omit<Card, 'title'> & { title?: string }): Cell => ({
    dial: { percent: 0, ring: 'plain', icon: 'plain', ...dial },
    value, tone, name,
    card: { title: w.cacheTitle, ...card },
  })
  if (tokens === undefined || expiresAt === undefined || ttl === undefined)
    return cell({ ring: 'dim', icon: 'dim' }, w.waiting, 'dim', 'Cache', { side: w.waiting, rows: [], notes: [w.noteWaiting] })

  const isLong = tokens >= LONG_TOKENS
  const isShortCache = ttl === '5m'
  const hasSummary = facts.hasSummary && !isShortCache
  const left = facts.isWarm ? Math.max(0, expiresAt - now) : 0
  const at = clock(expiresAt)
  const title = isLong && facts.isSummaryOff && !isShortCache ? w.cacheTitleOff : w.cacheTitle
  const expiry = { label: w.cacheExpiry, value: at }
  const reread = { label: w.reread, value: kilo(tokens) }

  if (left === 0) {
    if (hasSummary && facts.isSummaryBlocked)
      return cell({ ring: 'red', isSolid: true }, w.expired, 'red', w.noSummary,
        { side: w.expired, rows: [expiry, reread], notes: [w.noteReread, w.noteKept] })
    if (hasSummary)
      return cell({ percent: 100, ring: 'blue', icon: 'blue' }, w.expired, 'blue', w.summaryMade,
        { side: w.expired, rows: [expiry, { label: w.nextMessage, value: w.usesSummary }], notes: [w.noteSummaryUsed, w.noteAsleep] })
    const tone = isLong ? 'red' : 'dim'
    return cell({ ring: tone, icon: tone }, w.expired, tone, 'Cache',
      { title, side: w.expired, rows: [expiry, reread], notes: [w.noteReread, isLong ? w.noteKept : w.noteShort] })
  }

  const minutes = Math.floor(left / MINUTE)
  const percent = Math.min(100, ((Math.max(0.5, minutes) * MINUTE) / (isShortCache ? SHORT_CACHE : LONG_CACHE)) * 100)
  const value = shortSpan(left)
  const last = facts.readShare === undefined ? [] : [{ label: w.lastMessage, value: w.fromCache(facts.readShare) }]
  const card = (notes: string[], middle: CardRow[] = []) => ({ title, side: w.minutesLeft(minutes), rows: [expiry, ...middle, ...last], notes })

  if (isShortCache) {
    const isEnding = left < SHORT_CACHE_SOON_LEFT
    return cell({ percent, ring: isEnding ? 'orange' : 'plain', icon: isEnding ? 'orange' : 'plain' }, value, isEnding ? 'orange' : 'plain',
      isEnding ? w.soonExpiry : 'Cache', card([w.noteReads, w.noteCached, w.noteFive]))
  }
  if (hasSummary && facts.isSummaryBlocked)
    return cell({ ring: 'orange', isSolid: true }, w.summaryBlocked, 'orange', w.expiresIn(value),
      card([w.noteBlocked(SUMMARY_BLOCKED_FROM), w.noteBeforeAway], [{ label: w.autoSummary, value: w.blockedAt(SUMMARY_BLOCKED_FROM) }]))
  if (hasSummary) {
    const middle = [{ label: w.autoSummary, value: w.around(clock(expiresAt - SUMMARY_LEFT)) }]
    const notes = [w.noteKeep(at), w.noteThenSummary(Math.max(1, minutes))]
    const untilSummary = left - SUMMARY_LEFT
    if (untilSummary <= 0) return cell({ percent: 100, ring: 'blue', icon: 'blue' }, w.summaryMade, 'blue', w.expiresIn(value), card(notes, middle))
    const share = (Math.max(0.5, Math.floor(untilSummary / MINUTE)) * MINUTE) / (LONG_CACHE - SUMMARY_LEFT)
    return cell({ percent: Math.min(100, share * 100), ring: 'blue', icon: 'blue' }, shortSpan(untilSummary), 'plain', w.untilSummary, card(notes, middle))
  }
  if (left < EXPIRY_SOON_LEFT) {
    const tone = isLong ? 'orange' : 'plain'
    return cell({ percent, ring: tone, icon: tone }, value, tone, w.soonExpiry, card([w.noteRereadSoon(at), w.noteKept]))
  }
  return cell({ percent }, value, 'plain', 'Cache', card([w.noteReads, w.noteCached, ...(isLong && facts.isSummaryOff ? [w.noteSummaryOff] : [])]))
}

export type ContextFacts = {
  tokens?: number
  isCompacted: boolean
  max: number
  compactAt?: number | null
  guides?: number
  system?: number
}

export function contextOf(w: Words, facts: ContextFacts): Cell {
  const { tokens, max, compactAt } = facts
  const name = `/ ${kilo(max)}`
  const limit = compactAt ?? max
  const marks = [LONG_TOKENS, RECOMMENDED_TOKENS].filter(mark => mark < limit * COMPACT_ORANGE).map(mark => (mark / max) * 100)
  if (tokens === undefined) {
    const value = facts.isCompacted ? w.compacted : w.waiting
    return {
      dial: { percent: 0, ring: 'dim', icon: 'dim', marks }, value, tone: 'dim', name,
      card: { title: w.contextTitle, side: value, rows: [], notes: [facts.isCompacted ? w.noteCompacted : w.noteContextWaiting] },
    }
  }
  const alarm: Tone = tokens >= limit * COMPACT_RED ? 'red' : tokens >= limit * COMPACT_ORANGE ? 'orange' : 'plain'
  const ring: Tone = alarm !== 'plain' ? alarm : tokens >= RECOMMENDED_TOKENS ? 'yellow' : 'plain'
  const hasParts = facts.guides !== undefined && facts.system !== undefined
  const guides = Math.min(tokens, facts.guides ?? 0)
  const system = Math.min(tokens - guides, facts.system ?? 0)
  const parts = ([[w.talk, tokens - guides - system, 'blue'], [w.guides, guides, 'orange'], [w.system, system, 'calm']] as const)
  return {
    dial: { percent: Math.min(100, (tokens / max) * 100), ring, icon: 'plain', marks }, value: kilo(tokens), tone: alarm, name,
    card: {
      title: w.contextTitle,
      side: `${kilo(tokens)} / ${kilo(max)}`,
      bar: hasParts ? parts.map(([, size, dot]) => ({ share: (size / max) * 100, dot })) : undefined,
      rows: [
        ...(hasParts ? parts.map(([label, size, dot]) => ({ label, value: kilo(size), dot })) : []),
        ...(compactAt === undefined ? [] : [compactAt === null ? { label: w.compactOff, value: w.off } : { label: w.untilCompact, value: kilo(Math.max(0, compactAt - tokens)) }]),
      ],
      notes: [w.noteWindow, ...(compactAt === undefined ? [] : [compactAt === null ? w.noteCompactOff : w.noteCompact(kilo(compactAt))])],
    },
  }
}

export const modelName = (id: string) => {
  const [, family, major, minor] = /claude-([a-z]+)-(\d{1,2})(?:-(\d{1,2}))?(?!\d)/.exec(id) ?? []
  if (!family) return clean(id, 24)
  return `${family[0]!.toUpperCase()}${family.slice(1)} ${major}${minor ? `.${minor}` : ''}`
}

export type AgentSeen = Omit<AgentRow, 'endedAt'> & { isActive: boolean }

export function nextBatch(held: readonly AgentRow[], seen: readonly AgentSeen[], now: number): AgentRow[] {
  const active = seen.filter(one => one.isActive)
  const isOver = held.every(one => one.endedAt !== null)
  const base = isOver && active.length > 0 ? [] : held
  const rowOf = ({ isActive, ...row }: AgentSeen, endedAt: number | null): AgentRow => ({ ...row, endedAt: isActive ? null : endedAt })
  const kept = base.map(row => {
    const current = seen.find(one => one.id === row.id)
    return current ? rowOf(current, row.endedAt ?? now) : { ...row, endedAt: row.endedAt ?? now }
  })
  return [...kept, ...active.filter(one => !base.some(row => row.id === one.id)).map(one => rowOf(one, null))]
}

export function agentsOf(w: Words, agents: readonly AgentRow[], tokens: number, now: number): Cell {
  const run = agents.filter(one => one.endedAt === null).length
  const all = agents.length
  if (all === 0)
    return {
      dial: { percent: 0, ring: 'dim', icon: 'dim' }, value: '0', tone: 'dim', name: 'Agent',
      card: { title: w.agentTitle, side: w.agentNone, rows: [], notes: [w.noteAgentNone] },
    }
  const sorted = [...agents].sort((a, b) => Number(a.endedAt !== null) - Number(b.endedAt !== null))
  const shown = sorted.slice(0, all > CARD_AGENTS_MAX ? CARD_AGENTS_MAX - 1 : CARD_AGENTS_MAX)
  return {
    dial: { percent: ((all - run) / all) * 100, ring: 'plain', icon: 'plain', parts: all > DIAL_PARTS_MAX ? 1 : all },
    value: run ? String(run) : `✓${all}`, tone: 'plain', name: 'Agent',
    card: {
      title: w.agentTitle,
      side: w.agentSide(run, all - run),
      rows: [
        ...shown.map(one => ({
          label: [modelName(one.model), w.efforts[one.effort] ?? clean(one.effort, 10)].filter(Boolean).join(' · '),
          value: [clean(one.task, 40), span(w, (one.endedAt ?? now) - one.startedAt)].filter(Boolean).join(' · '),
        })),
        ...(all > shown.length ? [{ label: w.more, value: w.count(all - shown.length) }] : []),
        ...(tokens > 0 ? [{ label: w.tokens, value: kiloFine(tokens) }] : []),
      ],
    },
  }
}
