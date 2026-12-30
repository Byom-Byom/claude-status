import type { Dial, DotTone, Tone } from '../types'
import { LIMIT_ORANGE, LIMIT_RED, LINE_HEIGHT } from './numbers'

const DARK = 'ink:#fff;white:#ececec;calm:#b9b9bf;off:#8e8e94;yellow:#ffd426;orange:#ff9f0a;red:#ff5a50;blue:#64b5ff;purple:#b07cff;green:#30d158;cut:#1c1c1e;fill0:#6f6f76;fill1:#b35f00;fill2:#d93025'
const LIGHT = 'ink:#000;white:#1c1c1e;calm:#5f5f66;off:#6b6b70;yellow:#a87900;orange:#a65300;red:#c4231a;blue:#0b62b8;purple:#7a3fd6;green:#1f8a3b;cut:#fff;fill0:#c4c4c9;fill1:#ffc069;fill2:#ff9b92'
const vars = (list: string) => `svg{${list.split(';').map(one => `--${one}`).join(';')}}`
const STYLE = `<style>${vars(LIGHT)}@media (prefers-color-scheme:dark){${vars(DARK)}}</style>`
const FONT = "font-family=\"ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif\""

const svg = (width: number, height: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${STYLE}${body}</svg>`
const ink = (name: string, part: 'stroke' | 'fill' = 'stroke', opacity = 1) =>
  `style="${part}:var(--${name})${opacity < 1 ? `;${part}-opacity:${opacity}` : ''}"`
const n = (value: number) => String(Math.round(value * 1000) / 1000)

const FLAME = '<path d="M12 2.8c.8 3.5 5.8 6 5.8 11a5.8 5.8 0 0 1-11.6 0c0-2.6 1.3-4.2 2.7-5.5.3 1.7 1.1 2.9 2.2 3.3.5-3.1-.2-5.9.9-8.8z"/>'
const GLYPHS = {
  cache: FLAME,
  blocked: `${FLAME}<path d="M4 4l16 16"/>`,
  agent: '<path d="M10.6 8.9 7.3 14.6M13.4 8.9l3.3 5.7M9 17.2h6"/><circle cx="12" cy="6.3" r="2.8"/><circle cx="6" cy="17.2" r="2.8"/><circle cx="18" cy="17.2" r="2.8"/>',
  context: '<path d="M5 6h14M5 12h14M5 18h8"/>',
  files: '<path d="M3.5 8V7a2.5 2.5 0 0 1 2.5-2.5h3.2a2 2 0 0 1 1.5.7l1.3 1.5h6a2.5 2.5 0 0 1 2.5 2.5V17a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17z"/>',
  week: '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10.2h17M8 2.8v4M16 2.8v4"/>',
  model: '<path d="M12 3.2l2.3 6.1 6.1 2.3-6.1 2.3L12 20l-2.3-6.1-6.1-2.3 6.1-2.3z"/>',
  session: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7v5.2l3.4 2"/>',
}
export type Glyph = keyof typeof GLYPHS

const glyph = (name: Glyph, color: string, size: number, offset: number, width: number) =>
  `<g transform="translate(${offset} ${offset}) scale(${n(size / 24)})" fill="none" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${ink(color)}>${GLYPHS[name]}</g>`

const buttonIcon = (body: string) => svg(18, LINE_HEIGHT, `<g transform="translate(0 ${(LINE_HEIGHT - 18) / 2})">${body}</g>`)

export const calendar = () => svg(17, 17, glyph('week', 'white', 17, 0, 2))
export const folder = () => buttonIcon(glyph('files', 'white', 18, 0, 2))

const RING: Record<Tone, string> = { plain: 'calm', dim: 'off', yellow: 'yellow', orange: 'orange', red: 'red', blue: 'blue', purple: 'purple', green: 'green' }
const ICON: Record<Tone, string> = { ...RING, plain: 'white' }

export function dial({ percent, ring, icon, parts = 1, marks = [], isSolid = false }: Dial, name: Glyph, size: number) {
  if (isSolid) {
    const inner = size < 30 ? 16 : 18
    return svg(size, size, `<circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" ${ink(RING[ring], 'fill')}/>${glyph('blocked', 'cut', inner, (size - inner) / 2, 2.2)}`)
  }
  const width = size < 30 ? 3 : 3.2
  const center = size / 2
  const r = (size - width) / 2
  const length = 2 * Math.PI * r
  const gap = parts > 1 ? 5.5 : 0
  const one = length / parts
  const arc = (from: number, long: number, color: string, cap = 'butt', opacity = 1) =>
    `<circle cx="${center}" cy="${center}" r="${n(r)}" stroke-linecap="${cap}" stroke-dasharray="${n(Math.max(0, long))} ${n(length)}" stroke-dashoffset="${n(-from)}" ${ink(color, 'stroke', opacity)}/>`
  const done = Math.round((percent * parts) / 100)
  const body = parts > 1
    ? Array.from({ length: parts }, (_, k) => (k < done ? arc(k * one + gap / 2, one - gap, RING[ring]) : arc(k * one + gap / 2, one - gap, 'ink', 'butt', 0.19))).join('')
    : arc(0, length, 'ink', 'butt', 0.14) + (percent > 0 ? arc(0, (length * Math.min(100, percent)) / 100, RING[ring], percent < 100 ? 'round' : 'butt') : '')
  const cuts = marks.map(mark => `<circle cx="${center}" cy="${center}" r="${n(r)}" fill="none" stroke="#000" stroke-width="${width + 1.5}" stroke-dasharray="2.2 ${n(length)}" stroke-dashoffset="${n(1.1 - (length * mark) / 100)}"/>`).join('')
  const mask = cuts && `<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="#fff"/>${cuts}</mask>`
  const inner = size < 30 ? 13 : 15
  return svg(size, size,
    `${mask}<g fill="none" stroke-width="${width}" transform="rotate(-90 ${center} ${center})"${mask && ' mask="url(#m)"'}>${body}</g>${glyph(name, ICON[icon], inner, (size - inner) / 2, 2.2)}`)
}

export const battery = (percent: number) => {
  const fill = percent >= LIMIT_RED ? 'fill2' : percent >= LIMIT_ORANGE ? 'fill1' : 'fill0'
  return svg(47, 18,
    `<clipPath id="b"><rect x="2.5" y="2.5" width="38" height="13" rx="3.5"/></clipPath><rect x=".6" y=".6" width="41.8" height="16.8" rx="5.5" fill="none" stroke-width="1.2" ${ink('ink', 'stroke', 0.5)}/><path d="M44 6v6c1.2-.5 1.9-1.7 1.9-3s-.7-2.5-1.9-3z" ${ink('ink', 'fill', 0.5)}/><rect x="2.5" y="2.5" width="${n(0.38 * percent)}" height="13" clip-path="url(#b)" ${ink(fill, 'fill')}/><text x="21.5" y="13.2" text-anchor="middle" ${FONT} font-size="11.5" font-weight="700" ${ink('white', 'fill')}>${percent}%</text>`)
}

export const pips = (percent: number, tone: Tone) =>
  svg(47, 12, Array.from({ length: 7 }, (_, k) => {
    const part = Math.max(0, Math.min(1, (percent * 7) / 100 - k))
    return `<rect x="${k * 7}" width="5" height="12" rx="1.5" ${ink('ink', 'fill', 0.17)}/>${part > 0.05 ? `<rect x="${k * 7}" y="${n(12 - 12 * part)}" width="5" height="${n(12 * part)}" rx="1.5" ${ink(ICON[tone], 'fill')}/>` : ''}`
  }).join(''))

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const value = (text: string, tone: Tone, width: number) =>
  svg(width, 20, `<text x="0" y="14.7" ${FONT} font-size="14" font-weight="600" ${ink(ICON[tone], 'fill')}>${escape(text)}</text>`)

export const dot = (tone: DotTone) => svg(8, 8, `<circle cx="4" cy="4" r="4" ${ink(tone, 'fill')}/>`)

export function bar(parts: readonly { share: number; dot: DotTone }[], width: number) {
  let x = 0
  const pieces = parts.map(part => {
    const long = (width * part.share) / 100
    const piece = `<rect x="${n(x)}" width="${n(Math.max(0, long - 1))}" height="8" ${ink(part.dot, 'fill')}/>`
    x += long
    return piece
  })
  return svg(width, 8, `<clipPath id="c"><rect width="${width}" height="8" rx="4"/></clipPath><g clip-path="url(#c)"><rect width="${width}" height="8" ${ink('ink', 'fill', 0.12)}/>${pieces.join('')}</g>`)
}

const PAUSE = 'M7.5 6h2.5v12H7.5zM14 6h2.5v12H14z'
const PLAY = 'M8.5 5.5v13L18.5 12z'
const BACK = 'M12 6v12L4 12zM20 6v12l-8-6z'
const NEXT = 'M12 6v12l8-6zM4 6v12l8-6z'
const shape = (path: string, size: number, offset: number, color: string, opacity = 1) =>
  `<g transform="translate(${offset} ${offset}) scale(${n(size / 24)})" stroke-width="1.5" stroke-linejoin="round" opacity="${opacity}" style="fill:var(--${color});stroke:var(--${color})"><path d="${path}"/></g>`

export const skip = (way: 'previous' | 'next', isOn: boolean) =>
  buttonIcon(shape(way === 'next' ? NEXT : BACK, 18, 0, isOn ? 'white' : 'off', isOn ? 1 : 0.55))

export function play(isPlaying: boolean, share: number | null, leftMs: number) {
  const length = 2 * Math.PI * 13.5
  const move = isPlaying && leftMs > 0
    ? `<animate attributeName="stroke-dasharray" from="${n(length * (share ?? 0))} 90" to="${n(length)} 90" dur="${n(leftMs / 1000)}s" fill="freeze"/>`
    : ''
  const ring = share === null ? '' :
    `<g fill="none" stroke-width="2" transform="rotate(-90 15 15)"><circle cx="15" cy="15" r="13.5" ${ink('ink', 'stroke', 0.14)}/><circle cx="15" cy="15" r="13.5" stroke-linecap="round" stroke-dasharray="${n(length * share)} 90" ${ink(isPlaying ? 'white' : 'off')}>${move}</circle></g>`
  return svg(30, 30, ring + shape(isPlaying ? PAUSE : PLAY, 17, 6.5, 'white'))
}

const NOTE = '<path d="M9 17.5V5.5l10-2v12" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="stroke:var(--white)"/><circle cx="6.5" cy="17.5" r="2.5" style="fill:var(--white)"/><circle cx="16.5" cy="15.5" r="2.5" style="fill:var(--white)"/>'

export function cover(jpeg: string, size: number, isDim: boolean, over?: 'play' | 'pause') {
  const corner = `<clipPath id="r"><rect width="${size}" height="${size}" rx="8"/></clipPath>`
  const icon = size * 0.5625
  const edge = (size - icon) / 2
  const picture = jpeg
    ? `<image href="data:image/jpeg;base64,${jpeg}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice"${isDim ? ' opacity=".5"' : ''}/>`
    : `<rect width="${size}" height="${size}" ${ink('ink', 'fill', 0.12)}/>${over ? '' : `<g transform="translate(${n(edge)} ${n(edge)}) scale(${n(icon / 24)})">${NOTE}</g>`}`
  const button = over
    ? `${jpeg ? `<rect width="${size}" height="${size}" fill="#000" fill-opacity=".55"/>` : ''}<path transform="translate(${n(edge)} ${n(edge)}) scale(${n(icon / 24)})" d="${over === 'play' ? PLAY : PAUSE}" ${jpeg ? 'fill="#fff"' : ink('white', 'fill')}/>`
    : ''
  return svg(size, size, `${corner}<g clip-path="url(#r)">${picture}${button}</g>`)
}
