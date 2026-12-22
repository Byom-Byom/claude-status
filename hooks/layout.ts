import type { Band, Cell } from '../types'
import { CELL_GAP, COLUMN_WIDTH, FULL_MUSIC_MARGIN, LIMIT_RED, MINI_MUSIC_MARGIN, SIDES_MARGIN } from './numbers'

export type Stage = { music: 'full' | 'mini' | null; hasNames: boolean; hasTime: boolean; hasPips: boolean; isFull: boolean; hasFiles: boolean; ring: number; isTiny?: boolean }

const NAMED: Stage = { music: null, hasNames: true, hasTime: true, hasPips: true, isFull: true, hasFiles: true, ring: 32 }
const NAMELESS: Stage = { ...NAMED, hasNames: false, hasPips: false, ring: 28 }
const TIMELESS: Stage = { ...NAMELESS, hasTime: false, isFull: false }
const TINY: Stage = { ...TIMELESS, hasFiles: false, isTiny: true }
export const SILENT_STAGES: readonly Stage[] = [NAMED, NAMELESS, TIMELESS, TINY]
export const MUSIC_STAGES: readonly Stage[] = [{ ...NAMED, music: 'full' }, ...SILENT_STAGES.map(stage => ({ ...stage, music: 'mini' as const })), TINY]
const WRAPPED: Stage = { ...TIMELESS, hasFiles: false }

export type Place = 'center' | 'between' | 'sides' | 'rows'

const FILES_WIDTH = 18
export const MUSIC = {
  full: { left: 81, right: 41, margin: FULL_MUSIC_MARGIN },
  mini: { left: 16, right: 16, margin: MINI_MUSIC_MARGIN },
}

const WIDTHS: Record<string, number> = { ' ': 4.9, '.': 3.1, '/': 5.6, '%': 11.7, '✓': 9.6, '<': 9.8, l: 3.5, i: 3.5, t: 4.9, r: 5, m: 12.3, w: 10.4, M: 12.9, W: 13.4 }
export function textWidth(text: string, size = 14, isBold = false) {
  let width = 0
  for (const letter of text) width += WIDTHS[letter] ?? (/[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(letter) ? 14 : /[A-Z]/.test(letter) ? 8.8 : 7.72)
  return Math.ceil((width * size * (isBold ? 1.05 : 1)) / 14)
}

export const scopedLabel = (name: string, stage: Stage) => (stage.isFull ? name : [...name][0]!)

export const roomOf = (kind: 'agent' | 'cache' | 'context', isEnglish: boolean) => (kind === 'agent' ? 30 : kind !== 'cache' ? 40 : isEnglish ? 52 : 41)

const cellWidth = (cell: Cell, room: number, stage: Stage) =>
  stage.ring + 8 + (stage.hasNames ? Math.max(room, textWidth(cell.value, 14, true), textWidth(cell.name, 12)) : textWidth(cell.value, 14, true))

const join = (widths: number[]) => widths.reduce((sum, width) => sum + width, 0) + CELL_GAP * Math.max(0, widths.length - 1)

export const sessionParts = (percent: number, stage: Stage) => ({
  hasTime: stage.hasTime || percent >= LIMIT_RED,
  hasName: !stage.isTiny && (stage.hasTime || percent < LIMIT_RED),
})

export function sides({ limits, agent, cache, context, isEnglish }: Band, stage: Stage) {
  const { week, scoped, session } = limits
  const percent = (value: number) => textWidth(`${value}%`, 14, true)
  const left: number[] = []
  if (week)
    left.push(17 + 6 + percent(week.percent) + (scoped ? 10 + textWidth(scopedLabel(scoped.name, stage)) + 6 + percent(scoped.percent) : stage.hasPips ? 47 + 6 : 0))
  if (session) {
    const { hasTime, hasName } = sessionParts(session.percent, stage)
    left.push((hasName ? textWidth('5h') + 6 : 0) + 47 + (hasTime && session.left ? 6 + textWidth(session.left) : 0))
  }
  const right = [
    ...(stage.isTiny ? [] : [cellWidth(agent, roomOf('agent', isEnglish), stage)]),
    cellWidth(cache, roomOf('cache', isEnglish), stage),
    cellWidth(context, roomOf('context', isEnglish), stage),
    ...(stage.hasFiles ? [FILES_WIDTH] : []),
  ]
  return [join(left), join(right)] as const
}

function placeOf(band: Band, stage: Stage, width: number): Place | null {
  const [left, right] = sides(band, stage)
  if (!stage.music) return left + right + (left > 0 ? SIDES_MARGIN : 0) <= width ? 'sides' : null
  const music = MUSIC[stage.music]
  if (Math.max(left + music.left, right + music.right) + music.margin <= (width + COLUMN_WIDTH) / 2) return 'center'
  return stage.music === 'mini' && left + right + music.left + music.right + music.margin * 2 <= width ? 'between' : null
}

function widest(band: Band): Band {
  const { week, scoped, session } = band.limits
  const wide = (cell: Cell, value: string): Cell => ({ ...cell, value: textWidth(value, 14, true) > textWidth(cell.value, 14, true) ? value : cell.value })
  return {
    ...band,
    limits: {
      week: week && { ...week, percent: Math.max(88, week.percent) },
      scoped: scoped && { ...scoped, percent: Math.max(88, scoped.percent) },
      session: session && { ...session, percent: Math.max(88, session.percent), left: '4h58m' },
    },
    agent: wide(band.agent, '12'),
    cache: wide(band.cache, '58m'),
    context: wide(band.context, '888k'),
  }
}

export function stageOf(band: Band, columns: number, hasMusic: boolean): { stage: Stage; place: Place } {
  const width = (columns - 1) * COLUMN_WIDTH
  const wide = widest(band)
  for (const stage of hasMusic ? MUSIC_STAGES : SILENT_STAGES) {
    const place = placeOf(wide, stage, width)
    if (place) return { stage, place }
  }
  return { stage: WRAPPED, place: 'rows' }
}
