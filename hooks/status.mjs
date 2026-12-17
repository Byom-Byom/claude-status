// Byom Claude Status, modified from token-weather-usage 3.16.0 (augiefra/claude-mods, Apache-2.0).
// What was changed, and the works it adapts, are in NOTICE.

const TEXT = {
  en: {
    percent: (n) => `${n}%`,
    labels: { five_hour: "5h", seven_day: "W", spend_limit: "$" },
    contextAlt: (percent, window) => `Context ${percent} of ${window}`,
    contextTip: {
      left: (tokens) => `${tokens} left`,
      compact: (left, at) => `Auto-compacts after ${left} more tokens (at about ${at})`,
      fill: (chat, instructions, system) => `Chat ${chat} · instructions ${instructions} · system ${system}`,
      turn: (trend) => `Last message: ${trend.replace(/^[▲▼]\s*/, "")}`,
    },
    fiveHourTip: (at, left) => (at ? `Resets at ${at} · ${left} left` : `${left} left`),
    cache: "cache",
    expired: "expired",
    compacted: "compacted",
    missed: "missed",
    causes: { model: "model changed", lapsed: "expired", prefix: "earlier content changed" },
    cost: (usd) => (usd >= 100 ? `≈ $${Math.round(usd)}` : `≈ $${usd.toFixed(2)}`),
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    dayParts: ["night", "morning", "afternoon", "evening"],
    dayPart: (day, part) => `${day} ${part}`,
    night: (day) => `${day} night`,
    date: (day, d, m) => `${day}, ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${Number(d)}`,
    runOut: (when) => `⚠ out ${when}`,
    runOutTip: (when, time) => `At this week's pace, the limit is reached ${when} around ${time}`,
    recentPace: (over, when, time) => (when ? `At the pace of the last ${over}, the limit is reached ${when} around ${time}` : `At the pace of the last ${over}, the limit lasts until the reset`),
    weekTip: {
      reset: (date, time, left) => `Resets ${date} at ${time} · ${left} left`,
      lasts: "At this week's pace, the limit lasts until the reset",
      reached: "This week's limit is used up",
      early: "The run-out estimate starts one day after a reset",
    },
    lastPrompt: (usd) => `+$${usd.toFixed(2)}`,
    lastPrompt5h: (points) => `+${decimal(points)}% 5h`,
    toRewrite: (tokens) => `${tokens} to reload`,
    newThread: "new conversation",
    money: (usd) => (usd < 0.01 ? "< $0.01" : `$${amount(usd)}`),
    atStake: (what) => `${what} if it expires`,
    tips: {
      warm: (time, oneHour) => `Cached until ${time} (${oneHour ? "1-hour" : "5-minute"} cache)`,
      lastRead: (share) => `Last message: ${share} read from cache`,
      soon: (time, tokens) => `Expires at ${time}. After that, the next message reloads the full context (${tokens}), which increases cost`,
      expired: (tokens) => `Cache expired. The next message reloads the full context (${tokens}), which increases cost`,
      compact: "To continue this conversation, /compact is recommended",
      newThread: "A new conversation avoids this cost",
      missed: (share, cause, tokens) => `Only ${share} read from cache (${cause}). ${tokens} reloaded`,
      compacted: "Compacted. The next message creates a new cache",
      waiting: "The time left appears after Claude's next reply here",
      about: "Messages cost less while the cache is active",
      idleAt: (time, left) => `Without a new message, auto-compacts around ${time} (in ${left})`,
      idleReturn: "After long inactivity, the conversation is summarized; the summary is used once the cache expires",
      idleReturned: "If a summary was created during inactivity, only the summary is loaded",
    },
    agents: (n) => (n === 1 ? "1 agent" : `${n} agents`),
    agentsRunning: (running, n) => `${running} running · ${n} total`,
    team: {
      group: (model, n) => (n > 1 ? `${model} × ${n}` : model),
      detail: (efforts, tokens) => `  ${efforts ? `effort ${efforts} · ` : ""}${tokens} tokens`,
      efforts: { low: "low", medium: "medium", high: "high", xhigh: "extra high", max: "max" },
      none: "No agents used in this conversation yet",
      running: (model, description, time) => `Running · ${model} · ${description} · ${time}`,
      doing: (tool, n) => `  ↳ ${tool} · ${n === 1 ? "1 call" : `${n} calls`}`,
      batch: (n, wall) => `Latest batch · ${n} agents · ${wall}`,
      batchHow: (together, calls) => [together ? `about ${together.toFixed(1)} at a time` : "", calls ? `${calls} ${calls === 1 ? "tool call" : "tool calls"}` : ""].filter(Boolean).join(" · "),
    },
    music: { previous: "Previous track", play: "Play", pause: "Pause", next: "Next track", cover: "Cover" },
    icons: { five_hour: "5-hour limit", seven_day: "7-day limit", spend_limit: "Spend limit", cache: "Prompt cache", agents: "Agents" },
  },
  ko: {
    percent: (n) => `${n}%`,
    labels: { five_hour: "5h", seven_day: "W", spend_limit: "$" },
    contextAlt: (percent, window) => `컨텍스트 ${window} 중 ${percent}`,
    contextTip: {
      left: (tokens) => `남은 공간 ${tokens}`,
      compact: (left, at) => `자동 압축까지 ${left} 남음 (약 ${at}에서 실행)`,
      fill: (chat, instructions, system) => `대화 ${chat} · 지침 ${instructions} · 시스템 ${system}`,
      turn: (trend) => `직전 메시지 ${trend.replace(/^[▲▼]\s*/, "")}`,
    },
    fiveHourTip: (at, left) => (at ? `${at} 재설정 · ${left} 남음` : `${left} 남음`),
    cache: "캐시",
    expired: "만료",
    compacted: "압축 완료",
    missed: "대부분 미적용",
    causes: { model: "모델 변경", lapsed: "캐시 만료", prefix: "이전 내용 변경" },
    cost: (usd) => (usd >= 100 ? `≈ $${Math.round(usd)}` : `≈ $${usd.toFixed(2)}`),
    weekdays: ["일", "월", "화", "수", "목", "금", "토"],
    dayParts: ["새벽", "오전", "오후", "저녁"],
    dayPart: (day, part) => `${day}요일 ${part}`,
    night: (day, next) => `${next}요일 새벽`,
    date: (day, d, m) => `${Number(m)}/${Number(d)}(${day})`,
    runOut: (when) => `⚠ ${when} 소진`,
    runOutTip: (when, time) => `이번 주 사용 속도 유지 시 ${when} ${time}경 한도 소진`,
    recentPace: (over, when, time) => (when ? `최근 ${over} 사용 속도 유지 시 ${when} ${time}경 한도 소진` : `최근 ${over} 사용 속도 유지 시 재설정 전까지 한도 충분`),
    weekTip: {
      reset: (date, time, left) => `${date} ${time} 재설정 · ${left} 남음`,
      lasts: "이번 주 사용 속도 유지 시 재설정 전까지 한도 충분",
      reached: "이번 주 한도 모두 사용",
      early: "소진 예상은 재설정 하루 후부터 표시",
    },
    lastPrompt: (usd) => `+$${usd.toFixed(2)}`,
    lastPrompt5h: (points) => `5h +${decimal(points)}%`,
    toRewrite: (tokens) => `다시 불러올 양 ${tokens}`,
    newThread: "새 대화",
    money: (usd) => (usd < 0.01 ? "< $0.01" : `$${amount(usd)}`),
    atStake: (what) => `만료 시 ${what}`,
    tips: {
      warm: (time, oneHour) => `${time}까지 유지 (${oneHour ? "1시간" : "5분"} 캐시)`,
      lastRead: (share) => `직전 메시지의 ${share}를 캐시에서 읽음`,
      soon: (time, tokens) => `${time} 만료 예정. 이후 메시지 전송 시 컨텍스트(${tokens}) 전체를 다시 불러오므로 비용 주의`,
      expired: (tokens) => `캐시 만료. 다음 메시지 전송 시 컨텍스트(${tokens}) 전체를 다시 불러오므로 비용 주의`,
      compact: "이 대화를 계속할 경우 /compact로 압축 권장",
      newThread: "새 대화에서는 해당 비용 없음",
      missed: (share, cause, tokens) => `캐시에서 ${share}만 읽음 (${cause}). ${tokens} 다시 불러옴`,
      compacted: "압축 완료. 다음 메시지 전송 시 캐시 새로 생성",
      waiting: "이 대화의 다음 답변 완료 후 남은 시간 표시",
      about: "캐시 유지 중에는 메시지 비용 절감",
      idleAt: (time, left) => `새 메시지가 없을 경우 ${time}경 자동 압축 (${left} 후)`,
      idleReturn: "장기 미사용 시 대화 자동 요약, 캐시 만료 후에는 요약본 사용",
      idleReturned: "미사용 중 요약본이 생성된 경우 전체 대신 요약본만 불러옴",
    },
    agents: (n) => `에이전트 ${n}`,
    agentsRunning: (running, n) => `${running}개 작동 중 · 전체 ${n}`,
    team: {
      group: (model, n) => (n > 1 ? `${model} × ${n}` : model),
      detail: (efforts, tokens) => `  ${efforts ? `추론 ${efforts} · ` : ""}${tokens} 토큰`,
      efforts: { low: "낮음", medium: "중간", high: "높음", xhigh: "엑스트라", max: "최대" },
      none: "이 대화에서 사용한 에이전트 없음",
      running: (model, description, time) => `작동 중 · ${model} · ${description} · ${time}`,
      doing: (tool, n) => `  ↳ ${tool} · ${n}회`,
      batch: (n, wall) => `최근 실행 · 에이전트 ${n}개 · ${wall}`,
      batchHow: (together, calls) => [together ? `평균 ${together.toFixed(1)}개 동시 실행` : "", calls ? `도구 ${calls}회` : ""].filter(Boolean).join(" · "),
    },
    music: { previous: "이전 곡", play: "재생", pause: "일시정지", next: "다음 곡", cover: "앨범 그림" },
    icons: { five_hour: "5시간 한도", seven_day: "주간 한도", spend_limit: "지출 한도", cache: "프롬프트 캐시", agents: "에이전트" },
  },
};
let T = TEXT.ko;

function amount(usd) {
  return Math.round(usd * 100) >= 10_000 ? String(Math.round(usd)) : usd.toFixed(2);
}

function approx(usd) {
  return usd < 0.01 ? T.money(usd) : `≈ ${T.money(usd)}`;
}

const HISTORY = 12;
const BARS = "▁▂▃▄▅▆▇█";
const FORECAST = [
  { upTo: 25, id: "clear", icon: "☀", color: "yellow" },
  { upTo: 50, id: "cloudy", icon: "☁", color: "cyan" },
  { upTo: 75, id: "showers", icon: "☂", color: "blue" },
  { upTo: 90, id: "storm", icon: "☇", color: "magenta" },
  { upTo: Infinity, id: "compact", icon: "↯", color: "red" },
];

const TURN_BARS = 5;
const CARD = { back: "background", line: "subtle" };
function whileHovered(Box, card) {
  return Box({ display: "none", hover: { display: "flex" }, children: [card] });
}

const CARD_SLOTS = 16;
const CARD_ROUNDS = 3;
let cardRound = 0;
function hiddenSlots({ Box, Button }, name, count) {
  const slot = (key) => Box({ key, children: [Button({ key: "press-" + key, label: name, plain: true, onPress: () => {} })] });
  return Box({ display: "none", children: Array.from({ length: count }, (_, i) => slot(name + i)) });
}

function hoverCard(Box, Text, tip, side) {
  const lines = plain(tip).split("\n").filter((line) => line.trim() !== "");
  return Box({
    position: "absolute",
    bottom: 1,
    [side]: 0,
    display: "none",
    hover: { display: "flex" },
    flexDirection: "column",
    paddingX: 1,
    paddingY: 0,
    borderStyle: "round",
    borderColor: CARD.line,
    backgroundColor: CARD.back,
    children: lines.map((line, i) => Text(line.startsWith("  ") ? { key: "t" + i, dimColor: true, children: line.trimStart() } : { key: "t" + i, children: line })),
  });
}

let readings = [];
let live = null;
let compactWindow = null;
let checkedWindow = null;
let overhead = null;
const TURNS_PREFIX = "turns:";
const TURNS_KEEP_MS = 8 * 24 * 3_600_000;
let sessionId = null;
let turnsKey = null;
const UNDER_MINUTE = "<1m";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const SPANS = { five_hour: 5 * HOUR, seven_day: 7 * DAY, seven_day_scoped: 7 * DAY };
const ORDER = ["five_hour", "seven_day", "spend_limit"];
const PACE_ALERT = 15;
const USED_ALERT = 90;
const SHARED_KEY = "limits";
let limits = { at: 0, list: [] };
const WEEK_KEY = "week";
const WEEK_GAP = 30 * MINUTE;
const WEEK_KEEP = 2 * DAY;
const PACE_SPAN = DAY;
const PACE_MIN_SPAN = 6 * HOUR;
const OUT_MIN_ELAPSED = DAY;
const OUT_MIN_USED = 15;
const OUT_ALERT = DAY;
let week = [];
let ticker = null;
const USAGE_URL = "https://api.anthropic.com/api/oauth/usage";
const SCOPED_KEY = "scoped";
const SCOPED_EVERY = 5 * MINUTE;
const SCOPED_KIND = "seven_day_scoped";
const PLAN_KINDS = { session: "five_hour", weekly_all: "seven_day" };
let scoped = { at: 0, list: [] };
let scopedBusy = false;
const SIGNED_OUT = "no subscription sign-in";
let signedOut = false;
const TTL = { "5m": 5 * MINUTE, "1h": HOUR };
const NO_VALUE = "—";
const CACHE_SOON = 10 * MINUTE;
const COMPACT_AT = 100_000;
const LARGE_CONTEXT = 300_000;
const MISS_SHARE = 50;
const MISS_WRITE = 1_000;
const GOOD_HIT = 90;
let cache = null;
let compacted = false;
let seenTtl = null;

const PRICES = {
  "claude-fable-5-1": { input: 10, read: 0.25 },
  "claude-mythos-5-1": { input: 10, read: 0.25 },
  "claude-fable-5": { input: 10, read: 1 },
  "claude-opus-5-5": { input: 4, read: 0.2 },
  "claude-opus-5": { input: 5, read: 0.5 },
  "claude-opus-4-8": { input: 5, read: 0.5 },
  "claude-opus-4-7": { input: 5, read: 0.5 },
  "claude-opus-4-6": { input: 5, read: 0.5 },
  "claude-sonnet-5-5": { input: 2, read: 0.1 },
  "claude-sonnet-5": { input: 2, read: 0.2 },
  "claude-sonnet-4-6": { input: 3, read: 0.3 },
  "claude-haiku-5-5": { input: 0.1, read: 0.01, over: { at: 100_000, input: 0.5, read: 0.05 } },
  "claude-haiku-4-5": { input: 1, read: 0.1 },
};

let cacheEnv = {};
let cacheTicker = null;
let cacheKey = "";
let cost = null;
let lastPrompt = null;
let promptBase = null;
let lastPrompt5h = null;
let promptBase5h = null;
let agents = [];
let agentsKey = "";
let team = {};
let activity = {};
let runs = {};
let past = [];
let activityDirty = false;
const BATCH_GAP = 30_000;
const AGENT_IDLE = 60_000;
const AGENT_STALLED = 10 * MINUTE;
const MUSIC_KEY = "music";
const COVER_KEY = "music-cover";
const MUSIC_STALE = 25_000;
const MUSIC_TRIES = 3;
const MUSIC_DRIFT = 2_000;
let music = null;
let cover = null;
let musicTicker = null;
let musicWatching = false;
let musicShown = false;
let musicFailures = 0;
let musicDrawn = "";
let musicStart = 0;

async function musicArgv($, action) {
  const { CLAUDE_PLUGIN_ROOT, CLAUDE_PID } = await $.process.hookEnv();
  const windows = (await $.env.get("SystemRoot")) || "C:\\Windows";
  return [`${windows}\\System32\\WindowsPowerShell\\v1.0\\powershell.exe`, "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", `${CLAUDE_PLUGIN_ROOT}/hooks/music.ps1`, action, CLAUDE_PID || "0"];
}

async function readMusic($) {
  const now = await $.clock.now();
  const stored = await $.store.get(MUSIC_KEY);
  if (musicWatching) return;
  if (!stored || now - stored.at > MUSIC_STALE) {
    if (musicFailures >= MUSIC_TRIES) return;
    musicWatching = true;
    void watchMusic($);
    return;
  }
  music = stored.state;
  if (music && (cover?.id !== music.id || cover.at !== stored.coverAt)) cover = (await $.store.get(COVER_KEY)) ?? cover;
}

async function watchMusic($) {
  try {
    const owner = await $.session.id();
    const started = await $.clock.now();
    await $.store.set(MUSIC_KEY, { at: started, owner, state: music, coverAt: cover?.at });
    let rest = "";
    for await (const { stream, text } of $.process.spawn({ argv: await musicArgv($, "watch") })) {
      if (stream !== "stdout") continue;
      const lines = (rest + text).split(/\r?\n/);
      rest = lines.pop();
      for (const line of lines.filter(Boolean)) {
        const read = JSON.parse(line);
        if ("png" in read) {
          cover = { id: read.cover, png: read.png, at: await $.clock.now() };
          await $.store.set(COVER_KEY, cover);
        } else {
          music = read.none ? null : read;
          musicFailures = 0;
        }
      }
      const stored = await $.store.get(MUSIC_KEY);
      if (stored && stored.owner !== owner) return;
      await $.store.set(MUSIC_KEY, { at: await $.clock.now(), owner, state: music, coverAt: cover?.at });
      await redrawMusic($);
    }
    if ((await $.clock.now()) - started > MUSIC_STALE) await $.store.set(MUSIC_KEY, { at: 0, owner, state: music, coverAt: cover?.at });
    else throw new Error("ended early");
  } catch {
    music = null;
    musicFailures++;
  } finally {
    musicWatching = false;
  }
}

async function controlMusic($, action) {
  if (action === "toggle" && music) {
    const now = await $.clock.now();
    music = { ...music, position: positionOf(music, now), at: now, playing: !music.playing };
    await redrawMusic($);
  }
  try {
    await $.process.run(await musicArgv($, action));
  } catch {}
}

async function redrawMusic($) {
  const now = await $.clock.now();
  const start = !music ? 0 : music.playing ? music.at - music.position : music.position;
  if (Math.abs(start - musicStart) > MUSIC_DRIFT) musicStart = start;
  const key = music ? [music.id, music.playing, musicStart, music.length, music.next, music.previous, cover?.at, clockShape(music.length - positionOf(music, now))].join("|") : "";
  if (key === musicDrawn) return;
  musicDrawn = key;
  $.ui.invalidate("ui.render");
}

function positionOf(m, now) {
  const position = m.playing && m.at > 0 ? m.position + now - m.at : m.position;
  return Math.min(m.length, Math.max(0, position));
}

function trackTime(ms) {
  const s = Math.floor(ms / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`;
}

function playerName(app) {
  const name = app.split("!").pop().replace(/\.exe$/i, "");
  return /^[0-9a-f]{8,}$/i.test(name) ? "" : name;
}

const SEP = "│";
const TEXT_CELLS = 6;
const TONES = { calm: "green", fast: "#a8690a", alert: "red" };
const ICON_SIZE = 16;
const RESERVED_COLUMNS = 2;

export function register(on, options) {
  const language = options?.language;
  const musicOn = options?.music !== false;

  on("session.start", async ($, e, next) => {
    ticker?.cancel();
    cacheTicker?.cancel();
    musicTicker?.cancel();
    T = TEXT[await languageOf($, language)];
    limits = { at: 0, list: [] };
    cacheEnv = await cacheEnvOf($);
    await refreshIdle($, await $.clock.now());
    const usage = await openSession($);
    await adoptShared($);
    if (limits.list.length === 0 && usage.rateLimits.length > 0) await shareLimits($, usage.rateLimits);
    scoped = { at: 0, list: [] };
    await refreshScoped($, await $.clock.now(), false);
    ticker = $.clock.every(MINUTE, async () => {
      await adoptShared($);
      await refreshScoped($, await $.clock.now(), true);
      await refreshIdle($, await $.clock.now());
      $.ui.invalidate("ui.render");
    });
    cacheTicker = $.clock.every(10_000, async () => {
      await followSession($);
      const key = cacheText(cacheState(await $.clock.now()));
      const changed = await refreshAgents($);
      if (key !== cacheKey || changed || activityDirty) {
        cacheKey = key;
        activityDirty = false;
        $.ui.invalidate("ui.render");
      }
    });
    if (!musicOn) {
      try {
        await $.store.delete(MUSIC_KEY);
        await $.store.delete(COVER_KEY);
      } catch {}
    } else if ((await $.env.get("OS")) === "Windows_NT") {
      let seconds = 0;
      musicTicker = $.clock.every(1_000, async () => {
        if (!musicShown) return;
        if (seconds++ % 3 === 0) {
          try {
            await readMusic($);
          } catch {}
        }
        await redrawMusic($);
      });
    }
    $.ui.invalidate("ui.render");
    return next(e);
  });

  on("tool.call", async ($, e, next) => {
    const id = e.agentId;
    if (!id || !runs[id]) return next(e);
    try {
      touch(id, await $.clock.now(), 1);
      const a = (activity[id] ??= { text: "", calls: 0 });
      a.text = toolText(e.tool, e);
      a.calls++;
      activityDirty = true;
    } catch {}
    try {
      return await next(e);
    } finally {
      try {
        touch(id, await $.clock.now(), -1);
      } catch {}
    }
  });

  on("agent.spawn", async ($, e, next) => {
    const started = await next(e);
    try {
      if (started?.agentId && !started.deny) {
        const id = started.agentId;
        const at = await $.clock.now();
        if (!runs[id]) runs[id] = { from: at, to: null, seen: at, busy: 0, ran: true, parentId: e.parentAgentId ?? null, ...baseOf(id) };
        else if (runs[id].to !== null) begin(id, runs[id], at);
      }
    } catch {}
    return started;
  });

  on("session.end", async ($, e, next) => {
    if (e.reason === "prompt_input_exit" || e.reason === "other") {
      ticker?.cancel();
      cacheTicker?.cancel();
      musicTicker?.cancel();
    }
    return next(e);
  });

  on("turn.step", async function* ($, e, next) {
    if (e.agentId) {
      const at = await $.clock.now();
      touch(e.agentId, at, 1);
      let result;
      try {
        result = yield* next(e);
      } finally {
        try {
          touch(e.agentId, await $.clock.now(), -1);
        } catch {}
      }
      if (result?.usage) recordAgentStep(e.agentId, result.usage, e.model, e.effort);
      return result;
    }
    await followSession($);
    const at = await $.clock.now();
    const result = yield* next(e);
    if (result?.usage) {
      recordRequest(at, result.usage, e.model, e.turnId);
      try {
        const { context, promptCache } = await $.session.usage();
        noteCache(promptCache);
        if (context?.window && context.tokens > 0) live = { tokens: context.tokens, window: context.window, percent: Math.round(context.percent ?? (context.tokens / context.window) * 100) };
        if (context?.window && checkedWindow !== context.window) void refreshCompactWindow($);
      } catch {}
      await refreshAgents($);
      $.ui.invalidate("ui.render");
    }
    return result;
  });

  on("turn.complete", async ($, e, next) => {
    const result = await next(e);
    if (e.agentId) {
      await refreshAgents($);
      await saveTurns($);
      $.ui.invalidate("ui.render");
      return result;
    }
    try {
      await followSession($);
      const usage = await $.session.usage();
      pushReading(usage.context);
      noteCache(usage.promptCache);
      if (usage.cost) {
        cost = usage.cost.usd;
        if (promptBase !== null && cost >= promptBase) lastPrompt = cost - promptBase;
        promptBase = cost;
      }
      const now5h = fiveHourOf(usage.rateLimits);
      if (now5h !== null) {
        lastPrompt5h = promptBase5h !== null && now5h >= promptBase5h ? Math.round((now5h - promptBase5h) * 10) / 10 : null;
        promptBase5h = now5h;
      }
      await saveTurns($);
      $.ui.invalidate("ui.render");
      void refreshCompactWindow($);
    } catch {}
    return result;
  });

  on("session.compact", async ($, e, next) => {
    const result = await next(e);
    if (e.agentId || e.trigger === "precompute" || !result || typeof result.skip === "string") return result;
    try {
      const last = readings[readings.length - 1];
      if (Number.isFinite(result.tokensAfter) && result.tokensAfter > 0 && last?.window > 0) {
        pushReading({ tokens: result.tokensAfter, window: last.window });
      } else {
        pushReading((await $.session.usage()).context);
      }
      compacted = true;
      await saveTurns($);
      $.ui.invalidate("ui.render");
    } catch {}
    return result;
  });

  on("session.measure", async ($, e, next) => {
    await followSession($);
    if (e.changed.includes("rateLimits") && e.rateLimits.length > 0) await shareLimits($, e.rateLimits);
    if (e.cost) cost = e.cost.usd;
    noteCache(e.promptCache);
    $.ui.invalidate("ui.render");
    return next(e);
  });

  on("ui.render", { component: "AbovePrompt" }, async ($, e, next) => {
    const props = e.props;
    if (props.hasSurvey || (readings.length === 0 && limits.list.length === 0)) return next(e);
    const elements = $.ui.resolve(e);
    const now = await $.clock.now();
    if (e.surface === "desktop") musicShown = true;
    const line = drawLine(elements, e.surface, props.bodyColumns ?? 80, now, (action) => void controlMusic($, action));
    const below = await next(e);
    return isBlank(below) ? line : elements.Box({ flexDirection: "column", children: [line, below] });
  });
}

async function openSession($) {
  sessionId = await $.session.id();
  turnsKey = TURNS_PREFIX + sessionId;
  readings = [];
  live = null;
  compactWindow = null;
  checkedWindow = null;
  overhead = null;
  cache = null;
  compacted = false;
  seenTtl = null;
  cacheKey = "";
  team = {};
  activity = {};
  runs = {};
  past = [];
  agents = [];
  agentsKey = "";
  lastPrompt = null;
  lastPrompt5h = null;
  await restoreTurns($);
  const usage = await $.session.usage();
  pushReading(usage.context);
  noteCache(usage.promptCache);
  void refreshCompactWindow($);
  cost = usage.cost?.usd ?? null;
  promptBase = cost;
  promptBase5h = fiveHourOf(usage.rateLimits);
  await refreshAgents($);
  return usage;
}

async function followSession($) {
  if ((await $.session.id()) !== sessionId) await openSession($);
}

async function languageOf($, choice) {
  if (choice === "en" || choice === "ko") return choice;
  if (choice !== "auto") return "ko";
  let locale = (await $.env.get("LC_ALL")) || (await $.env.get("LC_MESSAGES")) || (await $.env.get("LANG")) || "";
  if (!locale || locale === "C" || locale === "POSIX") locale = Intl.DateTimeFormat().resolvedOptions().locale;
  return /^ko/i.test(locale) ? "ko" : "en";
}

async function restoreTurns($) {
  const now = await $.clock.now();
  try {
    for (const key of await $.store.keys()) {
      if (!key.startsWith(TURNS_PREFIX)) continue;
      const saved = await $.store.get(key);
      if (key === turnsKey && saved && Array.isArray(saved.readings)) {
        readings = saved.readings.filter((r) => r && r.window > 0).slice(-HISTORY);
        if (Number.isFinite(saved.cache?.turnTotal)) cache = saved.cache;
        compacted = saved.compacted === true;
        if (saved.seenTtl === "5m" || saved.seenTtl === "1h") seenTtl = saved.seenTtl;
        if (Number.isFinite(saved.lastPrompt)) lastPrompt = saved.lastPrompt;
        if (Number.isFinite(saved.lastPrompt5h)) lastPrompt5h = saved.lastPrompt5h;
        if (saved.team && typeof saved.team === "object") team = Object.fromEntries(Object.entries(saved.team).filter(([, a]) => Number.isFinite(a?.tokens)));
      } else if (!saved || !(now - saved.at < TURNS_KEEP_MS)) await $.store.delete(key);
    }
  } catch {}
}

async function saveTurns($) {
  if (!turnsKey) return;
  try {
    await $.store.set(turnsKey, { at: await $.clock.now(), readings, cache, compacted, seenTtl, lastPrompt, lastPrompt5h, team });
  } catch {}
}

async function shareLimits($, list) {
  const at = await $.clock.now();
  if (isSideReading(list, at)) return;
  limits = { at, list: sortLimits(list) };
  let stored = null;
  try {
    stored = await $.store.get(SHARED_KEY);
  } catch {}
  if (!stored || !(stored.at > at)) {
    try {
      await $.store.set(SHARED_KEY, limits);
    } catch {}
  }
  await recordWeek($, at, list);
}

function isSideReading(list, now) {
  if (list.some((l) => l.kind === "five_hour")) return false;
  const held = limits.list.find((l) => l.kind === "five_hour");
  return !!held && Date.parse(held.resetsAt ?? "") > now;
}

async function recordWeek($, at, list) {
  const w = list.find((l) => l.kind === "seven_day");
  if (!w || !w.resetsAt || !Number.isFinite(w.percentUsed)) return;
  await loadWeek($);
  week = week.filter((s) => s.resetsAt === w.resetsAt && s.at <= at && at - s.at <= WEEK_KEEP);
  const last = week[week.length - 1];
  if (last && at - last.at < WEEK_GAP) return;
  week.push({ at, used: w.percentUsed, resetsAt: w.resetsAt });
  try {
    await $.store.set(WEEK_KEY, week);
  } catch {}
}

async function loadWeek($) {
  try {
    const saved = await $.store.get(WEEK_KEY);
    if (Array.isArray(saved)) week = saved;
  } catch {}
}

async function adoptShared($) {
  try {
    const stored = await $.store.get(SHARED_KEY);
    if (stored && Array.isArray(stored.list) && stored.at > limits.at && !isSideReading(stored.list, await $.clock.now())) limits = { at: stored.at, list: sortLimits(stored.list) };
  } catch {}
  await loadWeek($);
}

async function refreshScoped($, now, fetch) {
  let stored = null;
  try {
    stored = await $.store.get(SCOPED_KEY);
  } catch {}
  if (stored && Array.isArray(stored.list) && stored.at > scoped.at) scoped = { at: stored.at, list: stored.list };
  signedOut = stored?.error === SIGNED_OUT;
  if (!fetch || scopedBusy || now - Math.max(scoped.at, stored?.tried ?? 0) < SCOPED_EVERY) return;
  scopedBusy = true;
  const record = { at: scoped.at, tried: now, list: scoped.list, error: null };
  try {
    const auth = await $.session.authorize();
    signedOut = auth?.kind !== "bearer";
    if (signedOut) {
      record.error = SIGNED_OUT;
    } else {
      const res = await $.http.fetch(USAGE_URL, { headers: { "Content-Type": "application/json", "anthropic-beta": "oauth-2025-04-20" }, auth: auth.handle });
      if (!res.ok) {
        record.error = `HTTP ${res.status}`;
      } else {
        const body = JSON.parse(res.text);
        if (!Array.isArray(body?.limits)) {
          record.error = `no limits[]: ${Object.keys(body ?? {}).join(",")}`;
        } else {
          record.at = now;
          record.list = scopedOf(body.limits);
          scoped = { at: now, list: record.list };
          const plan = planOf(body.limits);
          if (plan.length > 0) await shareLimits($, [...limits.list.filter((l) => !plan.some((p) => p.kind === l.kind)), ...plan]);
        }
      }
    }
  } catch (err) {
    record.error = String(err?.message ?? err).slice(0, 200);
  } finally {
    scopedBusy = false;
  }
  try {
    await $.store.set(SCOPED_KEY, record);
  } catch {}
}

function planOf(rows) {
  return rows
    .filter((r) => r && Object.hasOwn(PLAN_KINDS, r.kind) && Number.isFinite(r.percent ?? r.utilization))
    .map((r) => {
      const resetMs = Math.round(Date.parse(r.resets_at ?? "") / MINUTE) * MINUTE;
      return { kind: PLAN_KINDS[r.kind], percentUsed: r.percent ?? r.utilization, resetsAt: Number.isFinite(resetMs) ? new Date(resetMs).toISOString() : undefined };
    });
}

function scopedOf(rows) {
  return rows
    .filter((r) => r && r.kind === "weekly_scoped" && r.scope?.model?.display_name && Number.isFinite(r.percent ?? r.utilization))
    .map((r) => ({ kind: SCOPED_KIND, name: plain(r.scope.model.display_name), percentUsed: r.percent ?? r.utilization, resetsAt: r.resets_at ?? undefined }));
}

function sortLimits(list) {
  const rank = (kind) => (ORDER.includes(kind) ? ORDER.indexOf(kind) : ORDER.length);
  return [...list].sort((a, b) => rank(a.kind) - rank(b.kind));
}

function gaugeOf(limit, now) {
  const used = Math.max(0, limit.percentUsed);
  const resetMs = limit.resetsAt ? Date.parse(limit.resetsAt) : NaN;
  const span = SPANS[limit.kind];
  const left = Number.isFinite(resetMs) ? Math.max(0, resetMs - now) : null;
  const elapsed = span && left !== null ? bound(((span - left) / span) * 100) : null;
  const pace = elapsed === null ? 0 : used - elapsed;
  const tone = used >= USED_ALERT || pace > PACE_ALERT ? "alert" : pace > 0 ? "fast" : "calm";
  const when = left !== null ? duration(left) : "";
  const resetAt = left !== null && limit.kind === "five_hour" ? clockTime(resetMs) : "";
  return { kind: limit.kind, label: T.labels[limit.kind] ?? limit.kind, used, elapsed, tone, value: T.percent(Math.round(used)), when, left, resetAt, out: runOutOf(limit, used, now), recent: limit.kind === "seven_day" && left !== null && used < 100 ? recentPace(limit, used, now, resetMs) : null };
}

function runOutOf(limit, used, now) {
  if (limit.kind !== "seven_day") return null;
  const resetMs = Date.parse(limit.resetsAt ?? "");
  if (!Number.isFinite(resetMs)) return null;
  const start = resetMs - SPANS.seven_day;
  if (now - start < OUT_MIN_ELAPSED || used < OUT_MIN_USED || used >= 100) return null;
  const rate = used / (now - start);
  if (!(rate > 0)) return null;
  const at = now + (100 - used) / rate;
  if (at >= resetMs) return null;
  return { at, left: at - now };
}

function recentPace(limit, used, now, resetMs) {
  let base = null;
  for (const s of week) {
    if (s.resetsAt !== limit.resetsAt || now - s.at < PACE_MIN_SPAN) continue;
    if (!base || Math.abs(now - s.at - PACE_SPAN) < Math.abs(now - base.at - PACE_SPAN)) base = s;
  }
  if (!base || !(used > base.used)) return null;
  const at = now + (100 - used) * (now - base.at) / (used - base.used);
  return { at: at < resetMs ? at : null, over: now - base.at };
}

function dayPartOf(ms) {
  const d = new Date(ms);
  const h = d.getHours();
  const part = h < 6 ? 0 : h < 12 ? 1 : h < 18 ? 2 : 3;
  if (h < 6) return T.night(T.weekdays[(d.getDay() + 6) % 7], T.weekdays[d.getDay()]);
  return T.dayPart(T.weekdays[d.getDay()], T.dayParts[part]);
}

function dateOf(ms) {
  const d = new Date(ms);
  return T.date(T.weekdays[d.getDay()], String(d.getDate()).padStart(2, "0"), String(d.getMonth() + 1).padStart(2, "0"));
}

function duration(ms) {
  const total = Math.round(ms / MINUTE);
  const days = Math.floor(total / 1440);
  const hours = Math.floor((total % 1440) / 60);
  const minutes = total % 60;
  if (days > 0) return `${days}d${hours}h`;
  return hours > 0 ? `${hours}h${String(minutes).padStart(2, "0")}m` : `${minutes}m`;
}

function clockTime(ms) {
  try {
    return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ms);
  } catch {
    const d = new Date(ms);
    return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")} UTC`;
  }
}

function fiveHourOf(list) {
  const w = (list ?? []).find((l) => l.kind === "five_hour");
  return w && Number.isFinite(w.percentUsed) ? w.percentUsed : null;
}

function decimal(x) {
  return x >= 10 ? String(Math.round(x)) : String(Math.round(x * 10) / 10);
}

function bound(percent) {
  return Math.min(100, Math.max(0, percent));
}

async function cacheEnvOf($) {
  const read = async (get) => {
    try {
      return (await get()) || "";
    } catch {
      return "";
    }
  };
  return {
    off: isTruthy(await read(() => $.env.get("DISABLE_PROMPT_CACHING"))),
    force5m: isTruthy(await read(() => $.env.get("FORCE_PROMPT_CACHING_5M"))),
    ttl: await read(() => $.env.get("CLAUDE_CODE_PROMPT_CACHE_TTL")),
    enable1h: isTruthy(await read(() => $.env.get("ENABLE_PROMPT_CACHING_1H"))),
  };
}

const IDLE_MIN = 200000;
const IDLE_FLOOR = 100000;
const IDLE_FRACTION = 0.9;
const IDLE_REFRESH = 10 * MINUTE;
let idle = null;
let idleRead = 0;

async function refreshIdle($, now) {
  if (idle && now - idleRead < IDLE_REFRESH) return;
  idleRead = now;
  try {
    const home = (await $.env.get("HOME")) || (await $.env.get("USERPROFILE"));
    if (!home) return;
    const flag = JSON.parse(await $.fs.read(`${home}/.claude.json`))?.cachedGrowthBookFeatures?.tengu_sunny_locket;
    const envMin = Number(await $.env.get("CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS"));
    const min = Number.isFinite(envMin) && envMin > 0 ? envMin : flag?.minTokens;
    const fraction = flag?.fireAtFraction;
    idle = {
      mode: flag?.mode === "compact" ? "compact" : flag?.mode === "compact_on_return" ? "return" : "off",
      minTokens: Number.isFinite(min) ? Math.max(IDLE_FLOOR, min) : IDLE_MIN,
      fraction: Number.isFinite(fraction) ? Math.min(0.95, Math.max(0.5, fraction)) : IDLE_FRACTION,
      disabled: (await $.settings.read({ key: "idleCompaction" })) === false,
    };
  } catch {}
}

function idleLine(now, ttl, tokens, expired = false) {
  if (!idle || idle.mode === "off" || idle.disabled || ttl !== TTL["1h"] || tokens < idle.minTokens) return null;
  if (idle.mode === "return") return expired ? T.tips.idleReturned : T.tips.idleReturn;
  const at = cache.at + idle.fraction * ttl;
  return at > now ? T.tips.idleAt(clockTime(at), duration(at - now)) : null;
}

function isTruthy(value) {
  return /^(1|true|yes|on)$/i.test(String(value).trim());
}

function recordRequest(at, usage, model, turnId) {
  const prev = cache;
  const read = usage.cache_read_input_tokens ?? 0;
  const write = usage.cache_creation_input_tokens ?? 0;
  const fresh = usage.input_tokens ?? 0;
  const total = read + write + fresh;
  const sameTurn = prev !== null && turnId !== undefined && prev.turnId === turnId;
  const cur = {
    at,
    turnId,
    model: usage.model || model || "",
    total,
    turnRead: read + (sameTurn ? prev.turnRead : 0),
    turnTotal: total + (sameTurn ? prev.turnTotal : 0),
    rebuilt: compacted || (sameTurn && prev.rebuilt),
    miss: sameTurn ? prev.miss : null,
  };
  if (prev && !compacted) {
    const gap = at - prev.at;
    const missed = write > MISS_WRITE && read < (prev.total * MISS_SHARE) / 100;
    if (!missed && read > 0 && gap > TTL["5m"]) seenTtl = "1h";
    else if (missed && gap > TTL["5m"] && gap < TTL["1h"] && cur.model === prev.model && total >= prev.total) seenTtl = "5m";
    if (missed) cur.miss = { cause: cur.model !== prev.model ? "model" : gap >= ttlMs() ? "lapsed" : "prefix", share: Math.round((read / total) * 100), write };
  }
  compacted = false;
  cache = cur;
}

function noteCache(promptCache) {
  if (!promptCache) return;
  seenTtl = promptCache.ttl;
  if (cache && promptCache.expiresAt) cache.expiresAt = promptCache.expiresAt;
}

function modelId(model) {
  const id = String(model ?? "").trim().toLowerCase().replace(/\[[^\]]*\]$/, "").replace(/-20\d{6}$/, "");
  return id.slice(Math.max(id.lastIndexOf("."), id.lastIndexOf("/")) + 1);
}

function priceOf(model, tokens = 0) {
  const id = modelId(model);
  if (!Object.prototype.hasOwnProperty.call(PRICES, id)) return null;
  const price = PRICES[id];
  return price.over && tokens > price.over.at ? price.over : price;
}

function writePrice(price, ttl) {
  return (ttl === TTL["1h"] ? 2 : 1.25) * price.input;
}

function ttlMs() {
  if (seenTtl) return TTL[seenTtl];
  if (cacheEnv.force5m) return TTL["5m"];
  if (cacheEnv.ttl === "5m" || cacheEnv.ttl === "1h") return TTL[cacheEnv.ttl];
  if (cacheEnv.enable1h) return TTL["1h"];
  const plan = limits.list.filter((l) => l.kind === "five_hour" || l.kind === "seven_day");
  return plan.length > 0 && plan.every((l) => l.percentUsed < 100) ? TTL["1h"] : TTL["5m"];
}

function cacheState(now) {
  if (cacheEnv.off) return null;
  if (compacted) return { tone: "none", value: T.compacted, detail: "", tip: T.tips.compacted };
  if (!cache) return { tone: "none", value: NO_VALUE, detail: "" };
  const tokens = readings.length > 0 ? readings[readings.length - 1].tokens : cache.total;
  const ttl = ttlMs();
  const expiresAt = cache.expiresAt ?? cache.at + ttl;
  const left = expiresAt - now;
  const price = priceOf(cache.model, tokens);
  const rewriteUsd = price ? (tokens * writePrice(price, ttl)) / 1e6 : null;
  if (left <= 0) {
    const rewrite = T.toRewrite(short(tokens));
    const detail = tokens < COMPACT_AT ? "" : price ? `${rewrite} ${approx(rewriteUsd)}` : rewrite;
    const advice = tokens >= LARGE_CONTEXT ? T.newThread : tokens >= COMPACT_AT ? "/compact" : "";
    const tip = [T.tips.expired(short(tokens))];
    const idleNote = idleLine(now, ttl, tokens, true);
    if (idleNote) tip.push(idleNote);
    if (tokens >= LARGE_CONTEXT) tip.push(T.tips.newThread);
    else if (tokens >= COMPACT_AT) tip.push(T.tips.compact);
    return { tone: "alert", value: T.expired, detail, advice, tip: tip.join("\n") };
  }
  const share = cache.turnTotal > 0 ? Math.round((cache.turnRead / cache.turnTotal) * 100) : 0;
  const time = left < MINUTE ? UNDER_MINUTE : duration(Math.min(left, 59 * MINUTE));
  const expiry = clockTime(expiresAt);
  const warm = T.tips.warm(expiry, ttl === TTL["1h"]);
  if (cache.miss) {
    const { cause, share: hit, write } = cache.miss;
    const surcharge = price ? (write * (writePrice(price, ttl) - price.read)) / 1e6 : 0;
    const extra = surcharge >= 0.01 ? ` · +${T.money(surcharge)}` : "";
    return { tone: "fast", time, value: T.percent(hit), detail: `${T.missed} · ${T.causes[cause]}${extra}`, tip: [T.tips.missed(T.percent(hit), T.causes[cause], short(write)), warm].join("\n") };
  }
  const shown = share >= GOOD_HIT || cache.rebuilt ? { time, value: time, detail: "" } : { time, value: T.percent(share), detail: time };
  if (left < CACHE_SOON) {
    const stake = T.atStake(price ? T.money(rewriteUsd) : short(tokens));
    const tip = [T.tips.soon(expiry, short(tokens))];
    const idleNote = idleLine(now, ttl, tokens);
    if (idleNote) tip.push(idleNote);
    return { tone: "fast", ...shown, urgent: true, stake, tip: tip.join("\n") };
  }
  const tip = share > 0 ? [warm, T.tips.lastRead(T.percent(share))] : [warm];
  const idleNote = idleLine(now, ttl, tokens);
  if (idleNote) tip.push(idleNote);
  return { tone: "calm", ...shown, urgent: false, tip: tip.join("\n") };
}

let listed = [];

async function refreshAgents($) {
  let list = [];
  try {
    list = await $.agent.list();
  } catch {
    return false;
  }
  listed = (list ?? []).filter((a) => a && a.id);
  const at = await $.clock.now();
  for (const a of listed) {
    const r = (runs[a.id] ??= { from: at, to: null, busy: 0, ran: false, parentId: a.parentId ?? null, ...baseOf(a.id) });
    r.status = a.status;
    if (a.status === "running" || a.status === "waiting" || a.status === "pending") {
      if (r.to !== null || (!r.ran && a.status === "running")) begin(a.id, r, at);
    } else if (r.to === null && !(r.busy > 0 && at - (r.seen ?? at) <= AGENT_STALLED)) {
      r.to = r.seen !== undefined && r.seen >= r.from ? Math.min(at, r.seen) : at;
      activityDirty = true;
    }
  }
  for (const [id, r] of Object.entries(runs)) {
    if (r.to !== null || r.seen === undefined || listed.some((a) => a.id === id)) continue;
    if ((r.busy > 0 ? at - r.seen > AGENT_STALLED : at - r.seen > AGENT_IDLE)) {
      r.to = r.seen;
      activityDirty = true;
    }
  }
  const running = listed.filter((a) => a.status === "running" || a.status === "waiting").map((a) => ({ id: a.id, type: a.type ?? "", description: masked(a.description ?? "") }));
  const key = running.map((a) => a.id).join(",");
  if (key === agentsKey) return false;
  agentsKey = key;
  agents = running;
  return true;
}

function recordAgentStep(id, usage, model, effort) {
  const a = (team[id] ??= { model: "", effort: null, tokens: 0 });
  a.model = usage.model || model || a.model;
  if (effort !== undefined && effort !== null) a.effort = effort;
  a.tokens += (usage.input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.output_tokens ?? 0);
}

function modelName(model) {
  const m = /^claude-([a-z]+)-(\d+(?:-\d+)*)$/.exec(modelId(model));
  return m ? `${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2].replace(/-/g, ".")}` : String(model ?? "");
}

function teamSize() {
  const ids = new Set(Object.keys(team));
  for (const a of agents) ids.add(a.id);
  return ids.size;
}

function teamTip(now) {
  const lines = [];
  const groups = new Map();
  for (const a of Object.values(team)) {
    const g = groups.get(a.model) ?? { n: 0, tokens: 0, efforts: new Map() };
    g.n++;
    g.tokens += a.tokens;
    if (a.effort !== null && a.effort !== undefined) {
      const e = T.team.efforts[a.effort] ?? String(a.effort);
      g.efforts.set(e, (g.efforts.get(e) ?? 0) + 1);
    }
    groups.set(a.model, g);
  }
  for (const [model, g] of [...groups].sort((x, y) => y[1].tokens - x[1].tokens)) {
    lines.push(T.team.group(modelName(model), g.n));
    lines.push(T.team.detail([...g.efforts].map(([e, n]) => (g.efforts.size > 1 ? `${e} ×${n}` : e)).join(" · "), short(g.tokens)));
  }
  const receipt = batchReceipt(now);
  if (teamSize() === 0 && receipt.length === 0) lines.push(T.team.none);
  for (const r of agents) {
    const a = team[r.id];
    lines.push(T.team.running(modelName(a?.model) || r.type, r.description, now - (runs[r.id]?.from ?? now) >= MINUTE ? duration(now - runs[r.id].from) : UNDER_MINUTE));
    const act = activity[r.id];
    if (act?.text) lines.push(T.team.doing(act.text, act.calls));
  }
  lines.push(...receipt);
  return lines.join("\n");
}

function touch(id, at, step) {
  const r = runs[id];
  if (!r) return;
  if (step > 0 && (r.to !== null || !r.ran)) begin(id, r, at);
  r.seen = at;
  r.busy = Math.max(0, (r.busy ?? 0) + step);
}

function begin(id, r, at) {
  if (r.ran && r.to !== null) {
    past.push({ id, from: r.from, to: r.to, ran: true, parentId: r.parentId, calls: callsOf(id) - (r.callsAt ?? 0) });
    if (past.length > 500) past.shift();
  }
  Object.assign(r, { from: at, to: null, seen: at, ran: true, ...baseOf(id) });
}

function baseOf(id) {
  return { callsAt: callsOf(id) };
}
const callsOf = (id) => activity[id]?.calls ?? 0;

function batchesOf(all) {
  const ran = all.filter((r) => r.ran).sort((x, y) => x.from - y.from);
  const out = [];
  let reach = -Infinity;
  for (const r of ran) {
    if (r.from > reach + BATCH_GAP || out.length === 0) out.push([]);
    out[out.length - 1].push(r);
    reach = Math.max(reach, r.to === null ? Infinity : r.to);
  }
  return out;
}

function batchReceipt(now) {
  const current = Object.entries(runs).map(([id, r]) => ({ id, ...r, calls: callsOf(id) - (r.callsAt ?? 0) }));
  const all = [...past, ...current].filter((r) => r.to !== null || r.busy > 0 || r.status === "waiting" || now - (r.seen ?? r.from) <= AGENT_STALLED);
  const batch = batchesOf(all).filter((b) => new Set(b.map((r) => r.id)).size >= 2 && b.every((r) => r.to !== null)).pop();
  if (!batch) return [];
  const wall = Math.max(...batch.map((r) => r.to)) - Math.min(...batch.map((r) => r.from));
  if (wall < 1000) return [];
  const ids = new Set(batch.map((r) => r.id));
  const work = batch.filter((r) => !ids.has(r.parentId)).reduce((n, r) => n + r.to - r.from, 0);
  const calls = batch.reduce((n, r) => n + r.calls, 0);
  const together = work / wall;
  const how = T.team.batchHow(together >= 1.2 ? together : 0, calls);
  return [T.team.batch(ids.size, span(wall)), ...(how ? [`  ${how}`] : [])];
}

function span(ms) {
  return ms < MINUTE ? `${Math.round(ms / 1000)}s` : duration(ms);
}

const TOOL_TEXT = 38;
function toolText(tool, e) {
  const s = (k) => (typeof e[k] === "string" ? e[k] : "");
  const base = (p) => p.split(/[\\/]/).pop() ?? p;
  const arg =
    tool === "Bash" || tool === "PowerShell" ? s("command")
    : ["Read", "Write", "Edit", "NotebookEdit"].includes(tool) ? base(s("file_path") || s("notebook_path"))
    : tool === "Grep" || tool === "Glob" ? s("pattern")
    : tool === "WebFetch" ? s("url")
    : tool === "WebSearch" ? s("query")
    : tool === "Agent" ? s("description")
    : tool === "Skill" ? s("skill")
    : "";
  let name = String(tool ?? "");
  if (name.startsWith("mcp__")) {
    const [server = "", ...parts] = name.slice(5).split("__");
    const action = parts.join(":");
    const room = 24 - [...action].length - 1;
    name = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(server) || !server ? action : room >= 4 ? `${fit(server, room)}:${action}` : action;
  }
  name = fit(name, 24);
  const one = masked(arg.replace(/\s+/g, " ").trim());
  return one ? `${name}(${fit(one, Math.max(8, TOOL_TEXT - [...name].length - 2))})` : name;
}

function plain(text) {
  return String(text ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, " ");
}

function fit(text, n) {
  const c = [...text];
  return c.length > n ? `${c.slice(0, n - 1).join("")}…` : text;
}

const KNOWN_TOKENS = [
  /\bsk-ant-[A-Za-z0-9_-]{20,}/g,
  /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}/g,
  /\b(?:sk|rk|pk)_live_[A-Za-z0-9]{16,}/g,
  /\b(?:sk|rk)_test_[A-Za-z0-9]{16,}/g,
  /\bwhsec_[A-Za-z0-9]{16,}/g,
  /\bre_[A-Za-z0-9_]{20,}/g,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}/g,
  /\bgithub_pat_[A-Za-z0-9_]{30,}/g,
  /\bglpat-[A-Za-z0-9_-]{20,}/g,
  /\bxox[abprs]-[A-Za-z0-9-]{20,}/g,
  /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
  /\bAIza[0-9A-Za-z_-]{35}\b/g,
  /\bya29\.[0-9A-Za-z_-]{20,}/g,
  /\bshp(?:at|ss|ca|pa)_[A-Fa-f0-9]{24,}/g,
  /\b(?:secret|ntn)_[A-Za-z0-9]{30,}/g,
  /\b(?:npm|hf)_[A-Za-z0-9]{30,}/g,
  /\bgsk_[A-Za-z0-9]{20,}/g,
  /\bdop_v1_[a-f0-9]{40,}/g,
  /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g,
];

function masked(text) {
  let t = text.slice(0, 2000)
    .replace(/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*/g, "•••")
    .replace(/(\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:)[^\s@/]+@/gi, "$1•••@")
    .replace(/(\bhttps?:\/\/[^\s?#"']*)[?#][^\s"']*/gi, "$1?…")
    .replace(/\b(Authorization\s*[:=]\s*)(?:[A-Za-z]+\s+)?[^\s"']+/gi, "$1•••")
    .replace(/\b((?:Set-)?Cookie\s*:\s*)[^"']+/gi, "$1•••")
    .replace(/\b(Bearer\s+["']?)[^\s"']{6,}/gi, "$1•••")
    .replace(/\b((?:X-)?Api-Key\s*:\s*)[^\s"']+/gi, "$1•••")
    .replace(/(\s(?:-u\s*|--user[\s=]+)["']?[^\s:"']+:)[^\s"']+/g, "$1•••")
    .replace(/(\s--(?:[a-z0-9]+-){0,3}(?:password|passwd|pass|token|api-key|apikey|secret|client-secret|auth-token|access-token|otp|ftp-password)[\s=]+)("[^"]*"|'[^']*'|[^\s"']+)/gi, "$1•••")
    .replace(/(\b(?:mysql|mysqldump|mariadb)\b[^|;&]*?\s-p)('[^']*'|"[^"]*"|[^\s"']+)/g, "$1•••")
    .replace(/(\b(?:sshpass|docker\s+login|podman\s+login|redis-cli)\b[^|;&]*?\s-[pa]\s*)('[^']*'|"[^"]*"|\S+)/g, "$1•••")
    .replace(/\b([A-Z0-9_]*(?:KEY|TOKEN|SECRET|PASS|PWD|AUTH|CREDENTIALS?)[A-Z0-9_]*\s*[=:]\s*)("[^"]*"|'[^']*'|[^\s"']+)/g, "$1•••")
    .replace(/((?:^|[\s"'{,;&?-])(?:[A-Za-z0-9]+[-_]){0,3}(?:api[-_]?key|apikey|token|secret|password|passwd|auth[-_]?token|access[-_]?key|private[-_]?key|client[-_]?secret)(?:\s*=|["']\s*:)\s*)("[^"]*"|'[^']*'|[^\s"'&,;}]+)/gi, "$1•••");
  for (const re of KNOWN_TOKENS) t = t.replace(re, "•••");
  return t;
}

function cacheText(state) {
  return state ? [`${T.cache} ${state.value}`, state.detail, state.stake, state.advice].filter(Boolean).join(" · ") : "";
}

function divider(Text, key) {
  return Text({ key, dimColor: true, children: SEP });
}

function gaugeBlock({ Box, Text }, mode, g) {
  const parts = [Text({ key: "l", children: g.label })];
  if (mode === "text") parts.push(textGauge(Box, Text, g));
  parts.push(Text(g.tone === "alert" ? { key: "v", bold: true, color: TONES.alert, children: g.value } : { key: "v", bold: true, children: g.value }));
  if (g.when && mode === "text") parts.push(Text({ key: "d", dimColor: true, children: `· ${g.when}` }));
  if (g.out) {
    const color = g.out.left <= OUT_ALERT ? TONES.alert : TONES.fast;
    parts.push(divider(Text, "o"), Text({ key: "w", bold: true, color, children: T.runOut(dayPartOf(g.out.at)) }));
  }
  return { key: "gauge-" + g.label, parts };
}

function cacheBlock({ Text }, mode, state) {
  const valueColor = state.tone === "alert" ? TONES.alert : state.tone === "fast" && (!state.urgent || !state.detail) ? TONES.fast : undefined;
  const parts = [
    Text({ key: "l", children: T.cache }),
    Text(state.tone === "none" ? { key: "v", dimColor: true, children: state.value } : { key: "v", bold: true, ...(valueColor ? { color: valueColor } : {}), children: state.value }),
  ];
  if (mode === "text") {
    const lead = state.urgent ? state.detail : "";
    const rest = [state.urgent ? "" : state.detail, state.stake, state.advice].filter(Boolean).join(" · ");
    if (lead) parts.push(Text({ key: "d", bold: true, color: TONES.fast, children: `· ${lead}` }));
    if (rest) parts.push(Text({ key: "e", dimColor: true, children: `· ${rest}` }));
  }
  return { key: "cache", parts };
}

function textGauge(Box, Text, g) {
  const used = Math.round((g.used / 100) * TEXT_CELLS);
  const time = g.elapsed === null ? used : Math.round((g.elapsed / 100) * TEXT_CELLS);
  const color = TONES[g.tone];
  const cell = (i) => {
    const key = "c" + i;
    if (i < Math.min(used, time)) return Text({ key, color, children: "━" });
    if (i < used) return Text({ key, color, children: "╍" });
    if (i < time) return Text({ key, dimColor: true, children: "╍" });
    return Text({ key, dimColor: true, children: "─" });
  };
  return Box({ key: "bar", flexDirection: "row", children: Array.from({ length: TEXT_CELLS }, (_, i) => cell(i)) });
}

function drawLine(elements, surface, columns, now, control) {
  const { Box, Text } = elements;
  const expired = (limit) => Date.parse(limit.resetsAt ?? "") <= now;
  const shown = (list) => (signedOut ? list.filter((limit) => !expired(limit)) : list.map((limit) => (expired(limit) ? { ...limit, percentUsed: 0, resetsAt: undefined } : limit)));
  const has = (kind) => limits.list.some((limit) => limit.kind === kind);
  const idle = !signedOut && has("seven_day") && !has("five_hour") ? [{ kind: "five_hour", percentUsed: 0 }] : [];
  const gauges = [
    ...[...idle, ...shown(limits.list)].map((limit) => gaugeOf(limit, now)),
    ...shown(scoped.list).map((limit) => ({ ...gaugeOf(limit, now), label: limit.name })),
  ];
  const cacheNow = cacheState(now);
  if (surface === "desktop") return drawPills(elements, gauges, cacheNow, columns, now, control);
  const mode = textWidth(gauges, cacheNow) <= columns - RESERVED_COLUMNS ? "text" : "none";

  const blocks = [];
  if (readings.length > 0) {
    const cur = measured(readings[readings.length - 1]);
    const f = forecastFor(cur.percent);
    const parts = [
      Text({ key: "icon", color: f.color, bold: true, children: f.icon }),
      Text({ key: "tokens", bold: true, children: short(cur.tokens) }),
      Text({ key: "window", dimColor: true, children: `/ ${short(cur.window)} (${T.percent(cur.percent)})` }),
    ];
    if (readings.length >= 2) {
      parts.push(Box({ key: "spark", flexDirection: "row", children: chartText(Text, f.color) }));
      const trend = trendWord();
      if (trend) parts.push(Text({ key: "d", dimColor: true, children: trend }));
    }
    blocks.push({ key: "context", parts });
  }
  for (const g of gauges) blocks.push(gaugeBlock(elements, mode, g));
  if (cacheNow) blocks.push(cacheBlock(elements, mode, cacheNow));
  if (cost !== null && cost >= 0.005 && mode !== "none") {
    const parts = [Text({ key: "v", bold: true, children: T.cost(cost) })];
    const share = lastPromptText();
    if (share) parts.push(Text({ key: "d", dimColor: true, children: `(${share})` }));
    blocks.push({ key: "cost", parts });
  }
  const crew = teamSize();
  if (crew > 0) blocks.push({ key: "agents", parts: [Text({ key: "v", bold: true, children: agentsText(crew, false) })] });

  const children = [];
  blocks.forEach((b, i) => {
    if (i > 0) children.push(Box({ key: "sep-" + i, paddingX: 1, children: [Text({ dimColor: true, children: SEP })] }));
    children.push(Box({ key: b.key, flexDirection: "row", columnGap: 1, alignItems: "center", children: b.parts }));
  });
  return Box({ flexDirection: "row", alignItems: "center", paddingX: 1, children });
}

const SLOT = { five_hour: 3 };
const TEXT_LIFT = 0.125;
const COLORS = { lime: "#c8f560", teal: "#5fc9b8", blue: "#7fa8f2", pink: "#f29ac0", orange: "#fd7933", red: "#ff6b6b", gray: "#a4a7ae" };
const KIND_COLORS = { context: COLORS.lime, five_hour: COLORS.pink, seven_day: COLORS.blue, seven_day_scoped: COLORS.blue, spend_limit: COLORS.gray, calm: COLORS.orange, fast: COLORS.orange, alert: COLORS.red, none: COLORS.gray, agents: COLORS.gray };
function rgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${alpha})`;
}
const tintOf = (hex) => [rgba(hex, 0.12), rgba(hex, 0.38)];
const RING = { size: 16, radius: 8.5, colors: { clear: COLORS.lime, cloudy: COLORS.teal, showers: COLORS.blue, storm: COLORS.orange, compact: COLORS.red } };
const RING_BOX = { x: 1.75, w: 20.5 };
const ringWidth = () => +((RING_BOX.w / 24) * RING.size).toFixed(2);
function ringSvg(percent, color) {
  const { size, radius } = RING;
  const length = (2 * Math.PI * radius * Math.max(2, Math.min(100, percent))) / 100;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ringWidth()}" height="${size}" viewBox="${RING_BOX.x} 0 ${RING_BOX.w} 24">` +
    `<circle cx="12" cy="12" r="${radius}" fill="none" stroke="${rgba(color, 0.25)}" stroke-width="3.5"/>` +
    `<circle cx="12" cy="12" r="${radius}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${length.toFixed(2)} 100" transform="rotate(-90 12 12)"/></svg>`
  );
}

const ICONS = {
  hourglass: (c) =>
    `<path d="M6.5 3h11M6.5 21h11M8 3c0 4.5 7.5 5.5 7.5 9S8 16.5 8 21M16 3c0 4.5-7.5 5.5-7.5 9s7.5 4.5 7.5 9" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.6 19.4h4.8L12 16.6z" fill="${c}"/>`,
  week: (c) =>
    `<rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="none" stroke="${c}" stroke-width="2"/><path d="M3.5 10h17M8 3v4M16 3v4" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="14" r="1.3" fill="${c}"/><circle cx="12" cy="14" r="1.3" fill="${c}"/><circle cx="16" cy="14" r="1.3" fill="${c}"/><circle cx="8" cy="17.3" r="1.3" fill="${c}"/><circle cx="12" cy="17.3" r="1.3" fill="${c}"/>`,
  flame: (c) =>
    `<g transform="translate(12 12) scale(1.1) translate(-12 -10)"><path d="M12 2.5c.8 3.2 4.9 5.4 4.9 10.1a4.9 4.9 0 0 1-9.8 0c0-2.3 1.1-3.7 2.4-4.9.2 1.6 1 2.7 2 3.1.4-2.9-.3-5.7.5-8.3z" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="1.85" stroke-linejoin="round"/></g>`,
  note: (c) =>
    `<path d="M9 17.5V5.5l10-2v12" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="2.5" fill="${c}"/><circle cx="16.5" cy="15.5" r="2.5" fill="${c}"/>`,
  nodes: (c) =>
    `<path d="M10.7 8.8 7.3 14.7M13.3 8.8l3.4 5.9M8.7 17.2h6.6" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="6.5" r="2.7" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="2"/><circle cx="6" cy="17.2" r="2.7" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="2"/><circle cx="18" cy="17.2" r="2.7" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="2"/>`,
};
const LIMIT_ICONS = { five_hour: "hourglass", seven_day: "week", spend_limit: "week" };
const ICON_X = { hourglass: [5.5, 13], week: [2.5, 19], flame: [5.6, 12.8], note: [3, 17], nodes: [2.3, 19.4] };
function icon(Svg, key, name, color, alt) {
  const [x, w] = ICON_X[name];
  const width = +((w / 24) * ICON_SIZE).toFixed(2);
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${ICON_SIZE}" viewBox="${x} 0 ${w} 24">${ICONS[name](color)}</svg>`;
  return Svg({ key, source, alt, width, height: ICON_SIZE });
}

function weekTip(g, now) {
  if (g.left === null) return "";
  const resetMs = now + g.left;
  const lines = [T.weekTip.reset(dateOf(resetMs), clockTime(resetMs), g.when)];
  if (g.used >= 100) {
    lines.push(T.weekTip.reached);
  } else if (now - (resetMs - SPANS.seven_day) < OUT_MIN_ELAPSED) {
    lines.push(T.weekTip.early);
  } else {
    lines.push(g.out ? T.runOutTip(dayPartOf(g.out.at), clockTime(g.out.at)) : T.weekTip.lasts);
    if (g.recent) lines.push(T.recentPace(duration(g.recent.over), g.recent.at && dayPartOf(g.recent.at), g.recent.at && clockTime(g.recent.at)));
  }
  return lines.join("\n");
}

function slot(Box, Text, key, children, props, units) {
  if (!units) return Text({ key, ...props, children });
  return Box({ key, minWidth: units, flexShrink: 0, flexDirection: "row", children: [Text({ ...props, children })] });
}

function pillBlocks({ Box, Text, Svg }, gauges, cacheNow, now, cut) {
  const blocks = [];
  if (readings.length > 0 || live) {
    const cur = measured(live ?? readings[readings.length - 1]);
    const f = forecastFor(cur.percent);
    const title = T.contextAlt(T.percent(cur.percent), short(cur.window));
    const trend = trendWord();
    const parts = [
      Svg({ key: "icon", source: ringSvg(cur.percent, RING.colors[f.id]), alt: title, width: ringWidth(), height: RING.size }),
      Text({ key: "tokens", bold: true, children: short(cur.tokens) }),
      ...(cut < 2 ? [Text({ key: "window", children: `${cut ? "" : `/ ${short(cur.window)} `}(${T.percent(cur.percent)})` })] : []),
    ];
    const left = short(Math.max(0, (cur.compactAt ?? cur.window) - cur.tokens));
    const tip = [cut ? title : "", cur.compactAt ? T.contextTip.compact(left, short(cur.compactAt)) : T.contextTip.left(left), fillLine(cur.tokens), trend ? T.contextTip.turn(trend) : ""].join("\n");
    blocks.push({ key: "context", tint: tintOf(KIND_COLORS.context), parts, tip });
  }
  for (const g of gauges) {
    const color = KIND_COLORS[g.kind] ?? COLORS.gray;
    const valueColor = g.tone === "alert" ? COLORS.red : g.tone === "fast" ? COLORS.orange : undefined;
    const parts = [
      ...(cut < 2 ? [icon(Svg, "k", LIMIT_ICONS[g.kind] ?? "week", color, T.icons[g.kind] ?? g.label)] : []),
      Text({ key: "l", children: g.label }),
      slot(Box, Text, "v", g.value, valueColor ? { bold: true, color: valueColor } : { bold: true }, SLOT[g.kind]),
    ];
    const weekly = g.kind === "seven_day" || g.kind === SCOPED_KIND;
    if (g.when && !weekly && !cut) parts.push(Text({ key: "d", children: g.when }));
    const tip = g.kind === "seven_day" ? weekTip(g, now) : weekly || !g.when ? "" : T.fiveHourTip(g.resetAt, g.when);
    blocks.push({ key: "gauge-" + g.label, kind: g.kind, tint: tintOf(color), parts, tip });
  }
  if (cacheNow) {
    const s = cacheNow;
    const color = KIND_COLORS[s.tone];
    const value = !compacted ? (s.time ?? s.value) : cut === 2 ? NO_VALUE : s.value.replace(/^./, (c) => c.toUpperCase());
    const valueColor = s.tone === "alert" ? COLORS.red : s.tone === "fast" ? COLORS.orange : undefined;
    const parts = [
      icon(Svg, "i", "flame", color, T.icons.cache),
      ...(compacted || cut === 2 ? [] : [Text({ key: "l", children: "Cache" })]),
      Text({ key: "v", ...(s.tone === "none" ? {} : { bold: true, ...(valueColor ? { color: valueColor } : {}) }), children: value }),
    ];
    const waiting = s.tone === "none" && !s.tip;
    const tip = [waiting ? T.tips.waiting : s.tip, waiting ? T.tips.about : ""].join("\n");
    blocks.push({ key: "cache", tint: tintOf(color), parts, tip });
  }
  const parts = [icon(Svg, "i", "nodes", KIND_COLORS.agents, T.icons.agents), Text({ key: "v", bold: true, children: agentsText(teamSize(), true) })];
  blocks.push({ key: "agents", hug: true, tint: tintOf(KIND_COLORS.agents), parts, tip: teamTip(now) });
  return blocks;
}

const MUSIC_WIDTH = 16.75;
const COVER_COLUMNS = 3;
const SIDE_COLUMNS = 4;
const SIDE_GAP = 0.5;
const GROUP_GAP = 1;
const PILL_GAP = 0.5;
const MUSIC_MIN_COLUMNS = 88;
const MUSIC_CARD = 34;

function musicBox({ Box, Text, Svg, Image, Button }, now, control) {
  const t = T.music;
  const position = positionOf(music, now);
  const share = music.length > 0 ? position / music.length : 0;
  const png = cover?.id === music.id ? cover.png : "";
  const picture = (columns, rows) =>
    png ? Image({ source: { png }, columns, rows, alt: t.cover }) : icon(Svg, undefined, "note", COLORS.gray, t.cover);
  const button = (action, name, label, enabled) =>
    Button({ key: `music-${action}-${cardRound}`, label, plain: true, ...(enabled ? {} : { dimColor: true }), onPress: () => control(action), children: [musicIcon(Svg, name, label, share, music.length - position)] });
  const side = (justifyContent, margin, child) => Box({ flexDirection: "row", alignItems: "center", justifyContent, [margin]: SIDE_GAP, width: SIDE_COLUMNS - SIDE_GAP, height: 1, flexShrink: 0, children: child ? [child] : [] });
  const line = (key, text, props) => Text({ key, wrap: "truncate-end", ...props, children: plain(text) });
  const about = [music.artist, music.album].filter(Boolean).join(" · ");
  const times = [music.length > 0 ? trackTime(music.length) : "", playerName(music.app)].filter(Boolean).join(" · ");
  const card = Box({
    position: "absolute",
    bottom: 1,
    left: (MUSIC_WIDTH - MUSIC_CARD) / 2,
    width: MUSIC_CARD,
    display: "none",
    hover: { display: "flex" },
    flexDirection: "row",
    alignItems: "center",
    columnGap: 1,
    paddingX: 1,
    paddingY: 0,
    borderStyle: "round",
    borderColor: CARD.line,
    backgroundColor: CARD.back,
    children: [
      picture(7, 3),
      Box({
        flexDirection: "column",
        width: MUSIC_CARD - 11,
        children: [line("title", music.title || playerName(music.app), { bold: true }), ...(about ? [line("about", about, {})] : []), line("times", times, { dimColor: true })],
      }),
    ],
  });
  return Box({
    key: "music",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: MUSIC_WIDTH,
    flexShrink: 0,
    children: [
      side("flex-end", "marginRight", picture(COVER_COLUMNS, 2)),
      button("previous", "previous", t.previous, music.previous),
      button("toggle", music.playing ? "pause" : "play", music.playing ? t.pause : t.play, true),
      button("next", "next", t.next, music.next),
      side("flex-start", "marginLeft", clockSvg(Svg, music.length - position, music.playing)),
      whileHovered(Box, card),
    ],
  });
}

const MUSIC_BUTTON = 24;
const MUSIC_ICONS = {
  previous: '<path d="M18 6.5v11L9.5 12z"/><path d="M7 6.5v11" fill="none"/>',
  next: '<path d="M6 6.5v11l8.5-5.5z"/><path d="M17 6.5v11" fill="none"/>',
  pause: '<path d="M9.8 8.8v6.4M14.2 8.8v6.4" fill="none"/>',
  play: '<path d="M10.3 8.6v6.8l5-3.4z"/>',
};
function musicIcon(Svg, name, alt, share, rest) {
  const ringed = name === "pause" || name === "play";
  const length = 2 * Math.PI * 10;
  const dash = (part) => `${(length * part).toFixed(1)} ${length.toFixed(1)}`;
  const moving = name === "pause" && rest > 0 ? `<animate attributeName="stroke-dasharray" from="${dash(share)}" to="${dash(1)}" dur="${(rest / 1000).toFixed(1)}s" fill="freeze"/>` : "";
  const progress = share > 0 || moving ? `<circle cx="12" cy="12" r="10" stroke="${COLORS.lime}" stroke-linecap="round" stroke-dasharray="${dash(share)}" transform="rotate(-90 12 12)">${moving}</circle>` : "";
  const ring = ringed ? `<g fill="none" stroke-width="2"><circle cx="12" cy="12" r="10" stroke="${rgba(COLORS.gray, 0.35)}"/>${progress}</g>` : "";
  const width = ringed ? MUSIC_BUTTON : 23;
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${MUSIC_BUTTON}" viewBox="${ringed ? "0 0 24 24" : `${name === "next" ? -2 : -1} -2 27 28`}">${ring}<g fill="${COLORS.gray}" stroke="${COLORS.gray}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${MUSIC_ICONS[name]}</g></svg>`;
  return Svg({ source, alt, width, height: MUSIC_BUTTON });
}

const CLOCK = { line: 20, digit: 8, colon: 4, font: "14px 'Segoe UI', system-ui, sans-serif" };
function clockShape(rest) {
  return rest >= HOUR ? `${Math.floor(rest / MINUTE)}m` : rest >= 10 * MINUTE ? "00:00" : "0:00";
}

function clockSvg(Svg, rest, moving) {
  if (music.length <= 0) return null;
  const { line, digit, colon, font } = CLOCK;
  const seconds = rest / 1000;
  const glyph = (text, x, y) => `<text x="${x}" y="${y + 15}" text-anchor="middle">${text}</text>`;
  const reel = (x, step, base) => {
    const shown = Math.floor(seconds / step) % base;
    const turn = step * base;
    const passed = turn - (seconds % turn);
    const digits = Array.from({ length: base }, (_, i) => glyph(base - 1 - i, digit / 2, i * line)).join("");
    const roll = moving ? `<animate attributeName="y" calcMode="discrete" values="${Array.from({ length: base }, (_, i) => -i * line).join(";")}" dur="${turn}s" begin="${(-passed).toFixed(2)}s" repeatDur="${(passed + seconds).toFixed(2)}s" fill="freeze"/>` : "";
    return `<svg x="${x}" y="${(shown + 1 - base) * line}" width="${digit}" height="${base * line}">${digits}${roll}</svg>`;
  };
  const shape = clockShape(rest);
  const minutes = shape === "00:00" ? 2 : 1;
  const tail = minutes * digit + colon;
  const width = rest >= HOUR ? shape.length * digit + colon : tail + 2 * digit;
  const drawn =
    rest >= HOUR
      ? `<text x="0" y="15">${shape}</text>`
      : (minutes === 2 ? reel(0, 600, 6) : "") + reel((minutes - 1) * digit, 60, 10) + glyph(":", tail - colon / 2, -1) + reel(tail, 10, 6) + reel(tail + digit, 1, 10);
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${line}" viewBox="0 0 ${width} ${line}" fill="${COLORS.gray}" style="font:${font}">${drawn}</svg>`;
  return Svg({ source, alt: trackTime(rest), width, height: line });
}

function drawPills(elements, gauges, cacheNow, columns, now, control) {
  const { Box, Text } = elements;
  cardRound = (cardRound + 1) % CARD_ROUNDS;
  const lifted = (p) => (p && p.type !== "Svg" ? Box({ marginBottom: TEXT_LIFT, children: [p] }) : p);
  const spaced = (parts) => parts.flatMap((p, i) => (i === 0 ? [lifted(p)] : [Text({ key: "sp" + i, children: " " }), lifted(p)]));
  const limitKinds = [...new Set(["five_hour", "seven_day", SCOPED_KIND, "spend_limit", ...gauges.map((g) => g.kind)])];
  const withMusic = music !== null && columns >= MUSIC_MIN_COLUMNS;
  const room = columns - (withMusic ? MUSIC_WIDTH + 2 * GROUP_GAP - 1 : GROUP_GAP + 1);
  const pick = (blocks, order) => order.flatMap((name) => blocks.filter((b) => (b.kind ?? b.key) === name));
  const sides = (cut) => {
    const blocks = pillBlocks(elements, gauges, cacheNow, now, cut);
    return [pick(blocks, limitKinds), pick(blocks, ["agents", "cache", "context"])];
  };
  const fits = ([left, right]) => cellsOfGroup(left) + cellsOfGroup(right) <= room;
  const full = sides(0);
  const [left, right] = fits(full) ? full : ([1, 2].map(sides).find(fits) ?? full);
  const isCut = left !== full[0];
  const width = (columns - (withMusic ? MUSIC_WIDTH + 2 * GROUP_GAP : GROUP_GAP + 1)) / 2;
  const group = (side, blocks) =>
    Box({
      flexDirection: "row",
      alignItems: "center",
      flexGrow: 1,
      flexShrink: 0,
      ...(isCut ? {} : { minWidth: width }),
      columnGap: PILL_GAP,
      children: blocks.map((b) =>
        Box({
          key: b.key,
          flexDirection: "row",
          alignItems: "center",
          children: b.tip ? [...spaced(b.parts), whileHovered(Box, hoverCard(Box, Text, b.tip, side))] : spaced(b.parts),
          justifyContent: "center",
          flexGrow: b.hug ? 0 : 1,
          flexShrink: 0,
          paddingX: b.hug ? 1 : 0.5,
          paddingY: 0,
          borderStyle: "round",
          borderColor: b.tint[1],
          backgroundColor: b.tint[0],
        }),
      ),
    });
  return Box({
    flexDirection: "row",
    flexWrap: withMusic ? "nowrap" : "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    columnGap: GROUP_GAP,
    rowGap: 0.4,
    children: [hiddenSlots(elements, "slot", cardRound * CARD_SLOTS), group("left", left), ...(withMusic ? [musicBox(elements, now, control)] : []), group("right", right), hiddenSlots(elements, "end", 1)],
  });
}

const CELL = 8;
const WIDE = /[\u1100-\uffdc]/;
function cellsOf(node) {
  if (typeof node === "string") return [...node].reduce((sum, c) => sum + (WIDE.test(c) ? 13 : "mMW%".includes(c) ? 11.8 : " ().:/".includes(c) ? 4.1 : 7.8), 0) / CELL;
  if (node.type === "Svg") return node.props.width / CELL;
  const inner = [node.children ?? node.props?.children].flat(2).reduce((sum, child) => sum + cellsOf(child), 0);
  return Math.max(node.props?.minWidth ?? 0, inner);
}

function cellsOfGroup(blocks) {
  const pill = (b) => b.parts.reduce((sum, part) => sum + cellsOf(part), 0) + (b.parts.length - 1) * cellsOf(" ") + (b.hug ? 2 : 1) + 2 / CELL;
  return blocks.reduce((sum, b) => sum + pill(b), 0) + Math.max(0, blocks.length - 1) * PILL_GAP;
}

function textWidth(gauges, cacheNow) {
  let width = 0;
  let blocks = 0;
  if (readings.length > 0) {
    const cur = measured(readings[readings.length - 1]);
    width += 2 + short(cur.tokens).length + 1 + `/ ${short(cur.window)} (${T.percent(cur.percent)})`.length;
    if (readings.length >= 2) width += 1 + turnDeltas().length + 1 + trendWord().length;
    blocks++;
  }
  for (const g of gauges) width += g.label.length + 1 + TEXT_CELLS + 1 + g.value.length + (g.when ? 3 + g.when.length : 0) + (g.out ? 3 + T.runOut(dayPartOf(g.out.at)).length : 0);
  blocks += gauges.length;
  if (cacheNow) {
    width += cacheText(cacheNow).length;
    blocks++;
  }
  if (cost !== null && cost >= 0.005) {
    const share = lastPromptText();
    width += T.cost(cost).length + (share ? 3 + share.length : 0);
    blocks++;
  }
  if (teamSize() > 0) {
    width += agentsText(teamSize(), false).length;
    blocks++;
  }
  return width + 3 * Math.max(0, blocks - 1) + 2;
}

function agentsText(n, desktop) {
  if (desktop) return agents.length > 0 ? String(agents.length) : n > 0 ? `✓${n}` : "0";
  return agents.length > 0 ? T.agentsRunning(agents.length, n) : T.agents(n);
}

function isBlank(node) {
  if (node == null || node === false || node === "") return true;
  if (Array.isArray(node)) return node.every(isBlank);
  if (typeof node === "string") return node.trim() === "";
  if (typeof node === "object" && (node.type === "Box" || node.type === "Text")) return isBlank(node.children ?? node.props?.children);
  return false;
}

function lastPromptText() {
  const parts = [];
  if (lastPrompt !== null && lastPrompt >= 0.005) parts.push(T.lastPrompt(lastPrompt));
  if (lastPrompt5h !== null && lastPrompt5h >= 0.1) parts.push(T.lastPrompt5h(lastPrompt5h));
  return parts.join(" · ");
}

function pushReading(context) {
  if (!context?.window || (context.tokens === undefined && readings.length > 0)) return;
  live = null;
  const tokens = context.tokens ?? 0;
  const percent = Math.round(context.percent ?? (tokens / context.window) * 100);
  readings = readings.filter((r) => r.tokens > 0);
  const last = readings[readings.length - 1];
  if (last && last.tokens === tokens && tokens > 0) return;
  readings.push({ tokens, window: context.window, percent });
  if (readings.length > HISTORY) readings = readings.slice(-HISTORY);
}

async function refreshCompactWindow($) {
  try {
    const { window, breakdown } = (await $.session.usage({ breakdown: "summary" })).context;
    checkedWindow = window;
    const { isAutoCompactEnabled: on, rawMaxTokens, autoCompactThreshold: at } = breakdown;
    compactWindow = on && rawMaxTokens > 0 && at > 0 ? { of: window, window: rawMaxTokens, at } : null;
    const sum = (ids) => breakdown.categories.reduce((n, c) => n + (ids.includes(c.id) ? c.tokens : 0), 0);
    overhead = { instructions: sum(["memory_files"]), system: sum(["system_prompt", "system_tools", "mcp_tools", "mcp_instructions", "custom_agents", "skills"]) };
    $.ui.invalidate("ui.render");
  } catch {}
}

function measured(reading) {
  if (compactWindow?.of !== reading.window) return reading;
  const { window, at } = compactWindow;
  return { tokens: reading.tokens, window, percent: Math.round((reading.tokens / window) * 100), compactAt: at };
}

function fillLine(tokens) {
  const chat = overhead ? tokens - overhead.instructions - overhead.system : 0;
  return chat > 0 ? T.contextTip.fill(short(chat), short(overhead.instructions), short(overhead.system)) : "";
}

function forecastFor(percent) {
  return FORECAST.find((band) => percent < band.upTo) ?? FORECAST[FORECAST.length - 1];
}

function turnDeltas() {
  const deltas = [];
  for (let i = 1; i < readings.length; i++) deltas.push(Math.max(0, readings[i].tokens - readings[i - 1].tokens));
  return deltas.slice(-TURN_BARS);
}

function barLevels() {
  const deltas = turnDeltas();
  const top = Math.max(...deltas, 1);
  return deltas.map((d) => d / top);
}

function chartText(Text, color) {
  const glyphs = barLevels().map((level) => BARS[Math.round(level * (BARS.length - 1))]);
  const last = glyphs.pop();
  const parts = [];
  if (glyphs.length > 0) parts.push(Text({ key: "past", dimColor: true, children: glyphs.join("") }));
  parts.push(Text({ key: "now", color, children: last }));
  return parts;
}

function trendWord() {
  if (readings.length < 2) return "";
  const delta = readings[readings.length - 1].tokens - readings[readings.length - 2].tokens;
  return delta > 0 ? `▲ +${short(delta)}` : `▼ −${short(-delta)}`;
}

function short(n) {
  if (n >= 999_500) return `${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 100_000) return `${Math.round(n / 1_000)}k`;
  if (n >= 1_000) return `${+(n / 1_000).toFixed(1)}k`;
  return String(n);
}
