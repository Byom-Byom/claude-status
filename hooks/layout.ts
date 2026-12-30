import type { Band, Cell } from '../types'
import { CELL_GAP, COLUMN_WIDTH, FULL_MUSIC_MARGIN, MINI_MUSIC_MARGIN, SIDES_EXTRA, TIGHT_GAP } from './numbers'

export type Stage = { music: 'full' | 'mini' | null; hasNames: boolean; hasPips: boolean; isFull: boolean; hasAgent: boolean; hasFiles: boolean; ring: number; gap: number }

const NAMED: Stage = { music: null, hasNames: true, hasPips: true, isFull: true, hasAgent: true, hasFiles: true, ring: 32, gap: CELL_GAP }
const NAMELESS: Stage = { ...NAMED, hasNames: false, hasPips: false, ring: 28 }
const FILELESS: Stage = { ...NAMELESS, hasFiles: false, gap: TIGHT_GAP }
const SHORT: Stage = { ...FILELESS, isFull: false }
const AGENTLESS: Stage = { ...SHORT, hasAgent: false }
const WITH_AGENT: readonly Stage[] = [NAMED, NAMELESS, FILELESS, SHORT]
export const SILENT_STAGES: readonly Stage[] = [...WITH_AGENT, AGENTLESS]
export const MUSIC_STAGES: readonly Stage[] = [{ ...NAMED, music: 'full' }, ...WITH_AGENT.map(stage => ({ ...stage, music: 'mini' as const })), SHORT, AGENTLESS]

export type Place = 'center' | 'between' | 'sides' | 'rows'

const FILES_WIDTH = 18
export const MUSIC = {
  full: { left: 81, right: 41, margin: FULL_MUSIC_MARGIN },
  mini: { left: 16, right: 16, margin: MINI_MUSIC_MARGIN },
}

const WIDTHS: Record<string, number> = { ' ': 4.9, '.': 3.1, '/': 5.6, '%': 11.7, '✓': 9.6, '<': 9.8, l: 3.5, i: 3.5, t: 4.9, r: 5, m: 12.3, w: 10.4, M: 12.9, N: 10.5, W: 13.4 }
export function textWidth(text: string, size = 14, isBold = false) {
  let width = 0
  for (const letter of text) width += WIDTHS[letter] ?? (/[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(letter) ? 14 : /[A-Z]/.test(letter) ? 8.8 : 7.72)
  return Math.ceil((width * size * (isBold ? 1.05 : 1)) / 14)
}

export const scopedLabel = (name: string, stage: Stage) => (stage.isFull ? name : [...name][0]!)

export const roomOf = (kind: 'agent' | 'cache' | 'context', isEnglish: boolean) => (kind === 'agent' ? 30 : kind !== 'cache' ? 40 : isEnglish ? 52 : 41)

const cellWidth = (cell: Cell, room: number, stage: Stage) =>
  stage.ring + 8 + (stage.hasNames ? Math.max(room, textWidth(cell.value, 14, true), textWidth(cell.name, 12)) : textWidth(cell.value, 14, true))

const join = (widths: number[], gap: number) => widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, widths.length - 1)

export function sides({ limits, agent, cache, context, isEnglish }: Band, stage: Stage) {
  const { week, scoped, session } = limits
  const percent = (value: number) => textWidth(`${value}%`, 14, true)
  const left: number[] = []
  if (week)
    left.push(17 + 6 + percent(week.percent) + (scoped ? 10 + textWidth(scopedLabel(scoped.name, stage)) + 6 + percent(scoped.percent) : stage.hasPips ? 47 + 6 : 0))
  if (session) left.push((stage.isFull ? textWidth('5h') + 6 : 0) + 47 + (session.left ? 6 + textWidth(session.left) : 0))
  const right = [
    ...(stage.hasAgent ? [cellWidth(agent, roomOf('agent', isEnglish), stage)] : []),
    cellWidth(cache, roomOf('cache', isEnglish), stage),
    cellWidth(context, roomOf('context', isEnglish), stage),
    ...(stage.hasFiles ? [FILES_WIDTH] : []),
  ]
  return [join(left, stage.gap), join(right, stage.gap)] as const
}

function placeOf(band: Band, stage: Stage, width: number): Place | null {
  const [left, right] = sides(band, stage)
  if (!stage.music) return left + right + (left > 0 ? stage.gap + SIDES_EXTRA : 0) <= width ? 'sides' : null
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
  return { stage: Math.max(...sides(wide, NAMED)) <= width ? NAMED : SHORT, place: 'rows' }
}
