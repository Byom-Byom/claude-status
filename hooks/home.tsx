import type { Band, Tone } from '../types'
import * as art from './art'
import { CardBody, CardBox, Label, TwoLines, Value, across, space } from './band'
import type { Table } from './band'
import { limitTone } from './figures'
import { textWidth } from './layout'
import { BAND_TRIM, CELL_GAP, COLUMN_WIDTH } from './numbers'
import { wordsOf } from './words'

const RING = 32

export function drawHome(table: Table, { limits, isEnglish }: Band, columns: number) {
  const { Box, Svg } = table
  const { week, scoped, session } = limits
  const w = wordsOf(isEnglish)
  const cells = [
    week && { ...week, name: w.week, glyph: 'week', color: 'blue' } as const,
    scoped && { ...scoped, card: undefined, glyph: 'model', color: 'purple' } as const,
    session && { ...session, name: w.session, glyph: 'session', color: 'green' } as const,
  ].filter(cell => cell !== undefined)
  const room = (columns * COLUMN_WIDTH) / cells.length - CELL_GAP - RING - 8
  const hasNames = cells.every(cell => textWidth(cell.name) + 6 + textWidth('100%', 14, true) <= room)
  const hasNotes = hasNames && cells.every(cell => textWidth(cell.note, 12) <= room)
  return (
    <Box width="100%" alignItems="center" justifyContent="space-between">
      {cells.map(({ name, percent, note, card, glyph, color }) => {
        const tone: Tone = limitTone(percent)
        const top = <Box alignItems="center" columnGap={across(6)} flexShrink={0}>{hasNames && Label(table, name, false)}{Value(table, `${percent}%`, tone)}</Box>
        return (
          <Box key={glyph} alignItems="center" columnGap={across(8)} flexShrink={0} marginY={-space(BAND_TRIM)}>
            <Svg source={art.dial({ percent, ring: tone === 'plain' ? color : tone, icon: 'plain' }, glyph, RING)} alt={hasNames ? '' : name} width={RING} height={RING} />
            {hasNotes && note ? TwoLines(table, top, note) : top}
            {card && CardBox(table, glyph === 'week' ? 'left' : 'right', CardBody(table, card))}
          </Box>
        )
      })}
    </Box>
  )
}
