import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Cover, Music, Track } from '../types'
import { coverOf, positionOf, scriptArgs, trackOf } from './music'
import { MUSIC_LEASE, MUSIC_RETRY_AFTER, POSITION_DRIFT, PRESS_GUARD, PRESS_TIMEOUT } from './numbers'

const trackAt = atom({ plugin: 'byom-status', key: 'track' } as const, null, { shape: 'track-1' })
const coverAt = atom({ plugin: 'byom-status', key: 'cover' } as const, null, { shape: 'cover-2' })

const me = crypto.randomUUID()
let isWatching = false
let leaseVersion = 0
let watchAgainAt = 0
let coverStamp = ''
let shown: Track | null | undefined
let pressed: { until: number; playing: boolean } | null = null

function isSameTrack(a: Track | null | undefined, b: Track | null, now: number) {
  if (!a || !b) return a === b
  const plain = (track: Track) => JSON.stringify({ ...track, position: 0, at: 0 })
  return plain(a) === plain(b) && (a.length === 0 || Math.abs(positionOf(a, now) - positionOf(b, now)) < POSITION_DRIFT)
}

async function showTrack($: EngineInterface, track: Track | null, now: number) {
  if (pressed && now < pressed.until && track && track.playing !== pressed.playing) return
  pressed = null
  if (isSameTrack(shown, track, now)) return
  shown = track
  await update($, trackAt, () => track)
}

const stampOf = (cover: Cover) => `${cover.id}:${cover.jpeg.length}`

async function showCover($: EngineInterface, cover: Cover) {
  coverStamp = stampOf(cover)
  await update($, coverAt, () => cover)
}

export async function readMusic($: EngineInterface): Promise<Music | null> {
  const track = await read($, trackAt)
  return track && { track, cover: await read($, coverAt) }
}

async function takeLine($: EngineInterface, line: string): Promise<boolean> {
  let row: unknown
  try {
    row = JSON.parse(line)
  } catch {
    return true
  }
  const now = await $.clock.now()
  const cover = coverOf(row)
  if (cover) {
    await $.store.set('cover', cover)
    await showCover($, cover)
    return true
  }
  const track = trackOf(row, now)
  if (track === undefined) return true
  const written = await $.store.set('music', { owner: me, beat: now, track, cover: coverStamp }, { ifVersion: leaseVersion })
  if (!written.isSet) return false
  leaseVersion = written.version
  await showTrack($, track, now)
  return true
}

async function argsOf($: EngineInterface, ...rest: string[]) {
  return scriptArgs((await $.env.get('SystemRoot')) || 'C:\\Windows', $.plugin.root, ...rest)
}

async function watchMusic($: EngineInterface, startedAt: number) {
  isWatching = true
  try {
    const { CLAUDE_PID = '0' } = await $.process.hookEnv()
    let rest = ''
    for await (const { stream, text } of $.process.spawn({ argv: await argsOf($, 'watch', CLAUDE_PID) })) {
      if (stream !== 'stdout') continue
      const lines = (rest + text).split(/\r?\n/)
      rest = lines.pop()!
      for (const line of lines) if (line && !(await takeLine($, line))) return
    }
  } catch {
  } finally {
    isWatching = false
    const now = await $.clock.now()
    if (now - startedAt < MUSIC_LEASE) {
      watchAgainAt = now + MUSIC_RETRY_AFTER
      await showTrack($, null, now)
    }
  }
}

export async function tendMusic($: EngineInterface, now: number) {
  if (isWatching) return
  const { value, version } = await $.store.get('music', { isVersioned: true })
  const lease = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>
  const beat = typeof lease.beat === 'number' ? lease.beat : 0
  if (lease.owner !== me && beat <= now && now - beat < MUSIC_LEASE) {
    await showTrack($, trackOf(lease.track ?? { none: true }, now) ?? null, now)
    if (typeof lease.cover === 'string' && lease.cover !== coverStamp) {
      const cover = coverOf(await $.store.get('cover'))
      coverStamp = lease.cover
      if (cover) await showCover($, cover)
    }
    return
  }
  if (now < watchAgainAt) return
  const claim = await $.store.set('music', { ...lease, owner: me, beat: now }, { ifVersion: version })
  if (!claim.isSet) return
  leaseVersion = claim.version
  void watchMusic($, now).catch(() => {})
}

export async function pressMusic($: EngineInterface, action: 'toggle' | 'next' | 'previous') {
  const now = await $.clock.now()
  if (action === 'toggle' && shown) {
    const track = { ...shown, playing: !shown.playing, position: positionOf(shown, now), at: now }
    pressed = null
    await showTrack($, track, now)
    pressed = { until: now + PRESS_GUARD, playing: track.playing }
  }
  await $.process.run(await argsOf($, action), { timeoutMs: PRESS_TIMEOUT }).catch(() => {})
}

export async function releaseMusic($: EngineInterface) {
  if (isWatching) await $.store.delete('music', { ifVersion: leaseVersion }).catch(() => {})
}
