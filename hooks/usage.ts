import type { EngineInterface } from 'claude-code'

import { checkedReadings, readingsOfUsage } from './figures'
import type { Readings } from './figures'
import { USAGE_ASK_EVERY, USAGE_CHECK_EVERY, USAGE_TIMEOUT } from './numbers'

const USAGE_URL = 'https://api.anthropic.com/api/oauth/usage'

export let asked: Readings = {}
let nextCheckAt = 0

export async function readUsage($: EngineInterface) {
  const auth = await $.session.authorize()
  if (auth?.kind !== 'bearer') {
    asked = {}
    return
  }
  const { value, version } = await $.store.get('usage', { isVersioned: true })
  const held = (typeof value === 'object' && value !== null ? value : {}) as { triedAt?: unknown; readings?: unknown }
  asked = checkedReadings(held.readings)
  return { auth, held, version }
}

export async function askUsage($: EngineInterface, now: number) {
  if (now < nextCheckAt) return
  nextCheckAt = now + USAGE_CHECK_EVERY
  const usage = await readUsage($)
  if (!usage) return
  const { auth, held, version } = usage
  const triedAt = typeof held.triedAt === 'number' && held.triedAt <= now ? held.triedAt : 0
  if (now - triedAt < USAGE_ASK_EVERY) return
  const claim = await $.store.set('usage', { triedAt: now, readings: asked }, { ifVersion: version })
  if (!claim.isSet) return
  const response = await $.http.fetch(USAGE_URL, { auth: auth.handle, headers: { 'anthropic-beta': 'oauth-2025-04-20' }, timeoutMs: USAGE_TIMEOUT })
  const readings = response.ok ? readingsOfUsage(JSON.parse(response.text), now) : undefined
  if (!readings) return
  asked = readings
  await $.store.set('usage', { triedAt: now, readings })
}
