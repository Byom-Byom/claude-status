import type { Elements } from 'claude-code'

import type { Band, Card, Cell, Music } from '../types'
import * as art from './art'
import { limitTone } from './figures'
import { MUSIC, roomOf, scopedLabel, sessionParts, stageOf, textWidth } from './layout'
import type { Stage } from './layout'
import { positionOf } from './music'
import { BAND_TRIM, CARD_COLUMNS, CELL_GAP, COLUMN_WIDTH, LIMIT_RED, LINE_HEIGHT, TEXT_LIFT } from './numbers'
import { wordsOf } from './words'

export type Table = Elements['desktop']
export type Action = 'toggle' | 'next' | 'previous' | 'tasks' | 'file'
export type Press = { act: (action: Action) => Promise<void>; count: number }

export const across = (px: number) => px / COLUMN_WIDTH
const down = (px: number) => px / LINE_HEIGHT
export const space = (px: number) => px / (LINE_HEIGHT / 2)
const RULE = 'rgba(128,128,128,0.25)'

export function CardBox({ Box }: Table, side: 'left' | 'right', body: JSX.Element) {
  const place = side === 'right' ? { right: 0 } : { left: 0 }
  return (
    <Box position="absolute" bottom={2.4} {...place} display="none" hover={{ display: 'flex' }} borderStyle="round" backgroundColor="userMessageBackground">
      <Box flexDirection="column" width={CARD_COLUMNS}>{body}</Box>
    </Box>
  )
}

export function CardBody(table: Table, card: Card) {
  const { Box, Svg, Text } = table
  const rule = () => <Box height={down(1)} flexShrink={0} backgroundColor={RULE} />
  return (
    <Box flexDirection="column">
      <Box justifyContent="space-between" columnGap={1.5} marginBottom={space(8)}>
        <Text weight="semibold">{card.title}</Text>
        <Text weight="semibold" tabular>{card.side}</Text>
      </Box>
      {card.bar && <Box marginBottom={space(9)}><Svg source={art.bar(card.bar, CARD_COLUMNS * COLUMN_WIDTH)} alt="" width={CARD_COLUMNS * COLUMN_WIDTH} height={8} /></Box>}
      {card.rows.map(row => (
        <Box flexDirection="column">
          {rule()}
          <Box justifyContent="space-between" columnGap={1.5} paddingY={space(5)}>
            <Box alignItems="center" columnGap={0.75} flexShrink={0}>
              {row.dot && <Svg source={art.dot(row.dot)} alt="" width={8} height={8} />}
              <Text size="footnote" dimColor>{row.label}</Text>
            </Box>
            <Text size="footnote" tabular wrap="truncate-end">{row.value}</Text>
          </Box>
        </Box>
      ))}
      {card.notes && (
        <Box flexDirection="column">
          {rule()}
          <Box flexDirection="column" paddingTop={space(7)} rowGap={space(3)}>
            {card.notes.map(note => (
              <Box columnGap={0.75}>
                <Text size="footnote" dimColor>•</Text>
                <Box flexShrink={1}><Text size="footnote">{note}</Text></Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  )
}

export function Value({ Box, Svg, Text }: Table, text: string, tone: Cell['tone']) {
  if (tone === 'plain' || tone === 'dim')
    return <Box flexShrink={0} marginBottom={space(TEXT_LIFT)}><Text weight="semibold" tabular dimColor={tone === 'dim'}>{text}</Text></Box>
  const width = textWidth(text, 14, true)
  return <Box flexShrink={0}><Svg source={art.value(text, tone, width)} alt={text} width={width} height={LINE_HEIGHT} /></Box>
}

export const Label = ({ Box, Text }: Table, text: string, isDim: boolean) =>
  <Box flexShrink={0} marginBottom={space(TEXT_LIFT)}><Text tabular dimColor={isDim}>{text}</Text></Box>

export function TwoLines({ Box, Text }: Table, top: JSX.Element, bottom: string) {
  return (
    <Box flexDirection="column" flexShrink={0} height={down(30)}>
      <Box height={down(16)} alignItems="center" flexShrink={0}>{top}</Box>
      <Box height={down(14)} alignItems="center" flexShrink={0}><Text size="caption" dimColor>{bottom}</Text></Box>
    </Box>
  )
}

function Pressable({ Button }: Table, action: Action, label: string, press: Press, face: JSX.Element) {
  return <Button key={`${action}-${press.count}`} plain label={label} onPress={() => press.act(action)}>{face}</Button>
}

function DialCell(table: Table, kind: 'agent' | 'cache' | 'context', cell: Cell, stage: Stage, isEnglish: boolean, press: Press) {
  const { Box, Svg } = table
  const value = Value(table, cell.value, cell.tone)
  const face = (
    <Box alignItems="center" columnGap={across(8)} flexShrink={0}>
      <Svg source={art.dial(cell.dial, kind, stage.ring)} alt={stage.hasNames ? '' : cell.card.title} width={stage.ring} height={stage.ring} />
      {stage.hasNames ? (
        <Box flexShrink={0} minWidth={across(roomOf(kind, isEnglish))}>{TwoLines(table, value, cell.name)}</Box>
      ) : value}
    </Box>
  )
  return (
    <Box key={kind} alignItems="center" flexShrink={0}>
      {kind === 'agent' ? Pressable(table, 'tasks', wordsOf(isEnglish).openTasks, press, face) : face}
      {CardBox(table, 'right', CardBody(table, cell.card))}
    </Box>
  )
}

function LimitCells(table: Table, { limits }: Band, stage: Stage) {
  const { Box, Svg } = table
  const { week, scoped, session } = limits
  const parts = session && sessionParts(session.percent, stage)
  return [
    week && (
      <Box key="week" alignItems="center" columnGap={0.75} flexShrink={0}>
        <Svg source={art.calendar()} alt={week.card.title} width={17} height={17} />
        {!scoped && stage.hasPips && <Svg source={art.pips(week.percent, limitTone(week.percent))} alt="" width={47} height={12} />}
        {Value(table, `${week.percent}%`, limitTone(week.percent))}
        {scoped && <Box marginLeft={0.5} flexShrink={0}>{Label(table, scopedLabel(scoped.name, stage), true)}</Box>}
        {scoped && Value(table, `${scoped.percent}%`, limitTone(scoped.percent))}
        {CardBox(table, 'left', CardBody(table, week.card))}
      </Box>
    ),
    session && (
      <Box key="session" alignItems="center" columnGap={0.75} flexShrink={0}>
        {parts?.hasName && Label(table, '5h', false)}
        <Svg source={art.battery(session.percent)} alt={`${session.card.title} ${session.percent}%`} width={47} height={18} />
        {parts?.hasTime && session.left && Label(table, session.left, session.percent < LIMIT_RED)}
        {CardBox(table, 'left', CardBody(table, session.card))}
      </Box>
    ),
  ].filter(Boolean)
}

function MusicCell(table: Table, { track, cover }: Music, size: 'full' | 'mini', isEnglish: boolean, now: number, press: Press) {
  const { Box, Svg, Text } = table
  const w = wordsOf(isEnglish)
  const jpeg = cover?.id === track.id ? cover.jpeg : ''
  const position = positionOf(track, now)
  const share = track.length > 0 ? position / track.length : null
  const toggle = track.playing ? w.pause : w.play
  const skip = (way: 'previous' | 'next') => {
    const icon = <Svg source={art.skip(way, track[way])} alt="" width={18} height={LINE_HEIGHT} />
    return track[way] ? Pressable(table, way, w[way], press, icon) : icon
  }
  const seconds = Math.floor(track.length / 1000)
  const long = track.length > 0 ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : w.live
  const names = [track.artist, track.album].filter(Boolean).join(' · ')
  const card = (
    <Box columnGap={1.5} alignItems="center">
      <Svg source={art.cover(jpeg, 56, false)} alt="" width={56} height={56} />
      <Box flexDirection="column" width={CARD_COLUMNS - 8.5} flexShrink={0}>
        <Text weight="semibold" maxLines={2}>{track.title || w.untitled}</Text>
        {names && <Text maxLines={2}>{names}</Text>}
        <Text dimColor tabular>{[long, track.app].filter(Boolean).join(' · ')}</Text>
      </Box>
    </Box>
  )
  return (
    <Box key="music" alignItems="center" columnGap={across(8)} flexShrink={0} marginRight={across(MUSIC[size].left - MUSIC[size].right)}>
      {size === 'mini' ? (
        Pressable(table, 'toggle', toggle, press, <Svg source={art.cover(jpeg, 32, false, track.playing ? 'pause' : 'play')} alt="" width={32} height={32} />)
      ) : [
        <Svg source={art.cover(jpeg, 32, !track.playing)} alt="" width={32} height={32} />,
        skip('previous'),
        Pressable(table, 'toggle', toggle, press, <Svg source={art.play(track.playing, share, track.length - position)} alt="" width={30} height={30} />),
        skip('next'),
      ]}
      {CardBox(table, 'left', card)}
    </Box>
  )
}

export function drawBand(table: Table, band: Band, music: Music | null, columns: number, now: number, press: Press) {
  const { Box, Svg } = table
  const { stage, place } = stageOf(band, columns, music !== null)
  const gap = across(CELL_GAP)
  const trim = -space(BAND_TRIM)
  const [top, bottom] = place === 'rows' ? [{ marginTop: trim }, { marginBottom: trim }] : [{ marginY: trim }, { marginY: trim }]
  const left = <Box alignItems="center" columnGap={gap} flexShrink={0} {...top}>{LimitCells(table, band, stage)}</Box>
  const right = (
    <Box alignItems="center" columnGap={gap} flexShrink={0} {...bottom}>
      {!stage.isTiny && DialCell(table, 'agent', band.agent, stage, band.isEnglish, press)}
      {DialCell(table, 'cache', band.cache, stage, band.isEnglish, press)}
      {DialCell(table, 'context', band.context, stage, band.isEnglish, press)}
      {stage.hasFiles && Pressable(table, 'file', wordsOf(band.isEnglish).openFiles, press, <Svg source={art.folder()} alt="" width={18} height={LINE_HEIGHT} />)}
    </Box>
  )
  if (place === 'rows') return <Box flexDirection="column" alignItems="flex-start" rowGap={space(8)}>{left}{right}</Box>
  const middle = music && stage.music && <Box flexShrink={0} marginY={trim}>{MusicCell(table, music, stage.music, band.isEnglish, now, press)}</Box>
  if (place !== 'center') return <Box width="100%" alignItems="center" justifyContent="space-between">{left}{middle}{right}</Box>
  return (
    <Box width="100%" alignItems="center">
      <Box width="42%" flexShrink={0}>{left}</Box>
      <Box width="16%" flexShrink={0} justifyContent="center">{middle}</Box>
      <Box width="42%" flexShrink={0} justifyContent="flex-end">{right}</Box>
    </Box>
  )
}
