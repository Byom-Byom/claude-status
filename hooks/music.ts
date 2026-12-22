import type { Cover, Track } from '../types'
import { COVER_LETTERS_MAX } from './numbers'
import { clean } from './words'

export const scriptArgs = (windows: string, root: string, ...rest: string[]) =>
  [`${windows}\\System32\\WindowsPowerShell\\v1.0\\powershell.exe`, '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', `${root}/hooks/music.ps1`, ...rest]

const APPS: Record<string, string> = { msedge: 'Edge', chrome: 'Chrome', '308046b0af4a39cb': 'Firefox', 'microsoft.zunemusic': 'Media Player' }

export function appName(id: string) {
  const name = clean(id, 80).replace(/\.exe$/i, '')
  const store = name.split(/[_!]/)[0]!
  const known = APPS[store.toLowerCase()] ?? APPS[store.toLowerCase().split('.')[0]!]
  if (known) return known
  const last = name.includes('!') ? store.split('.').at(-1)! : name.split(/[\\/]/).at(-1)!
  return clean(last && last[0]!.toUpperCase() + last.slice(1), 24)
}

export function trackOf(value: unknown, now: number): Track | null | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const row = value as Record<string, unknown>
  if (row.none === true) return null
  if (typeof row.id !== 'string') return undefined
  const count = (key: string) => (typeof row[key] === 'number' && Number.isFinite(row[key]) ? Math.max(0, row[key]) : 0)
  const at = count('at')
  return {
    id: row.id, title: clean(row.title, 120), artist: clean(row.artist), album: clean(row.album), app: appName(String(row.app ?? '')),
    playing: row.playing === true, position: count('position'), at: at > 0 && at <= now ? at : now, length: count('length'),
    next: row.next === true, previous: row.previous === true,
  }
}

export function coverOf(value: unknown): Cover | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { cover, id, jpeg } = value as Record<string, unknown>
  const name = cover ?? id
  if (typeof name !== 'string' || typeof jpeg !== 'string') return undefined
  return { id: name, jpeg: jpeg.length <= COVER_LETTERS_MAX && /^[A-Za-z0-9+/=]*$/.test(jpeg) ? jpeg : '' }
}

export const positionOf = (track: Track, now: number) =>
  Math.max(0, Math.min(track.length || Infinity, track.playing ? track.position + Math.max(0, now - track.at) : track.position))
