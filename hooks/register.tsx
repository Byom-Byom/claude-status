import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { drawBand } from './band'
import type { Action } from './band'
import { drawHome } from './home'
import { FIRST_VALUES_WAIT, PRESS_SETTLE, REFRESH_EVERY } from './numbers'
import { pressMusic, readMusic, releaseMusic, tendMusic } from './player'
import { noteAnswer, noteCompaction, notePrompt, noteReadShare, noteReopened, noteTurnEnd, noteTurnStart, readBand, refresh } from './status'
import { askUsage, readUsage } from './usage'
import { isEnglishFor, wordsOf } from './words'

const pressesAt = atom({ plugin: 'byom-status', key: 'presses' } as const, 0, { shape: 'presses-1' })

const HOME_BAND = 'above-prompt-draft'
const PEOPLE = ['composer', 'bridge', 'sdk']

let isEnglish = false
let hasMusic = false
let isDrawn = false
let isRefreshing = false
let firstValues: Promise<void> | undefined
let settling: { cancel: () => void } | undefined

async function readFirstValues($: EngineInterface) {
  const now = await $.clock.now()
  await readUsage($).catch(() => {})
  await refresh($, now, isEnglish).catch(() => {})
}

async function refreshAll($: EngineInterface) {
  if (!isDrawn || isRefreshing) return
  isRefreshing = true
  try {
    const now = await $.clock.now()
    await refresh($, now, isEnglish).catch(() => {})
    void askUsage($, now).catch(() => {})
    if (hasMusic) await tendMusic($, now).catch(() => {})
  } finally {
    isRefreshing = false
  }
}

async function openPanel($: EngineInterface, pane: 'tasks' | 'file') {
  const answer = await $.mcp.call('ccd_view', 'show_pane', { pane }).catch(() => null)
  if (!answer || answer.isError) $.ui.toast(wordsOf(isEnglish).openFailed)
}

async function act($: EngineInterface, action: Action) {
  settling?.cancel()
  settling = $.clock.after(PRESS_SETTLE, () => void update($, pressesAt, count => count + 1).catch(() => {}))
  if (action === 'tasks' || action === 'file') await openPanel($, action)
  else await pressMusic($, action)
}

export const register: Register = (on, options) => {
  isEnglish = isEnglishFor(options.language)

  on('session.start', async ($, e, next) => {
    const started = await next(e)
    hasMusic = options.music !== false && (await $.session.info().catch(() => null))?.platform === 'windows'
    firstValues = Promise.race([readFirstValues($), $.clock.sleep(FIRST_VALUES_WAIT)])
    $.clock.every(REFRESH_EVERY, () => void refreshAll($).catch(() => {}))
    return started
  })

  on('session.end', async ($, e, next) => {
    if (e.reason !== 'clear' && e.reason !== 'resume') await releaseMusic($)
    return next(e)
  })

  on('classic.SessionStart', async ($, e, next) => {
    const isReopened = e.source === 'resume' || e.source === 'fork'
    if (isReopened && e.seconds_since_last_response !== undefined)
      noteReopened(e.session_id, e.seconds_since_last_response, e.prompt_cache_likely_expired === true, await $.clock.now())
    return next(e)
  })

  on('prompt.submit', ($, e, next) => {
    notePrompt(!e.isMeta && PEOPLE.includes(e.origin.kind), e.turnId !== undefined)
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    if (e.agentId !== undefined) return yield* next(e)
    if (e.index === 0) noteTurnStart(await $.clock.now())
    const step = yield* next(e)
    if (step.usage) {
      if (e.index === 0) noteReadShare(step.usage)
      noteAnswer(await $.clock.now())
    }
    return step
  })

  on('turn.complete', ($, e, next) => {
    if (e.agentId === undefined) noteTurnEnd()
    return next(e)
  })

  on('session.compact', async ($, e, next) => {
    const done = await next(e)
    if (e.agentId === undefined && e.trigger !== 'precompute' && 'messages' in done) noteCompaction()
    return done
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.hasSurvey) return next(e)
    isDrawn = true
    await firstValues
    const band = await readBand($, isEnglish)
    if (e.requestId === HOME_BAND) return band.limits.week || band.limits.session ? drawHome($.ui.resolve(e), band, e.props.bodyColumns) : next(e)
    const music = hasMusic ? await readMusic($) : null
    const press = { act: (action: Action) => act($, action), count: await read($, pressesAt) }
    return drawBand($.ui.resolve(e), band, music, e.props.bodyColumns, await $.clock.now(), press)
  })
}
