import { MINUTE } from './numbers'

const KO = {
  untilSummary: '뒤 요약', summaryMade: '요약본 있음', summaryBlocked: '요약 불가', noSummary: '요약본 없음', summarizing: '요약 중', summarySaved: '요약본 저장됨', expiresIn: (left: string) => `만료 ${left}`,
  soonExpiry: '곧 만료', expired: '만료', waiting: '대기', compacted: '압축됨',
  week: '주간', session: '5시간', resetsAt: (at: string) => `${at} 초기화`, resetsIn: (left: string) => `${left} 뒤 초기화`,
  weekTitle: '주간 한도', sessionTitle: '5시간 한도', reset: '재설정', left: '남은 시간', pace: '지금 속도로 쓰면',
  enough: '재설정까지 충분', spent: '한도 도달', runsOut: (at: string) => `${at} 무렵 소진`,
  cacheTitle: '캐시', cacheExpiry: '만료', cacheTitleOff: '캐시 (자동 요약 꺼짐)', minutesLeft: (m: number) => (m < 1 ? '1분 미만 남음' : `${m}분 남음`),
  autoSummary: '자동 요약', around: (at: string) => `${at} 무렵`, lastMessage: '직전 메시지',
  fromCache: (p: number) => `${p}%를 캐시에서 읽음`, nextMessage: '다음 메시지', usesSummary: '요약본 사용', reread: '다시 읽을 양',
  noteWaiting: '답변을 받으면 캐시의 남은 시간을 표시합니다.',
  noteReads: '답할 때마다 대화, 파일, 지침을 모두 읽습니다.',
  noteCached: '캐시가 있으면 이때 드는 사용량이 줄어듭니다.',
  noteSummaryOff: '만료 뒤에도 요약 없이 전체 대화로 이어집니다.',
  noteKeep: (at: string) => `${at} 전에 보내면 전체 대화로 이어집니다.`,
  noteThenSummary: (m: number) => `${m}분 후부터는 요약된 대화로 시작합니다.`,
  blockedAt: (p: number) => `불가 (주간 ${p}% 이상)`,
  noteBlocked: (p: number) => `주간 ${p}%부터는 요약되지 않을 수 있습니다.`,
  noteBeforeAway: '자리를 비우기 전에 인수인계를 작성하거나 /compact를 실행하세요.',
  noteSummaryUsed: '요약본만 읽어 사용량이 줄어듭니다.',
  noteSummarizing: '지금까지의 대화로 요약본을 만들고 있습니다.',
  noteSaved: '저장된 요약본으로 이어질 수 있습니다.',
  noteSavedUnused: '사용되지 않으면 대화, 파일, 지침을 새로 읽습니다.',
  noteSummaryUnknown: '요약본이 있는지 확인하지 못했습니다.',
  noteClosed: '요약하기 전에 앱이나 컴퓨터가 꺼졌을 수 있습니다.',
  noteAsleep: '요약할 때 컴퓨터가 절전 상태였을 수 있습니다.',
  noteRereadSoon: (at: string) => `${at}부터 대화, 파일, 지침을 새로 읽습니다.`,
  noteReread: '다음 답변 때 대화, 파일, 지침을 새로 읽습니다.',
  noteKept: '대화 내용은 그대로지만 사용량이 더 듭니다.',
  noteShort: '대화가 길수록 사용량이 더 듭니다.',
  noteFive: '한도를 넘거나 API 키로 쓰면 5분만 유지됩니다.',
  contextTitle: '컨텍스트', talk: '대화', guides: '지침', system: '시스템', untilCompact: '자동 압축까지', compactOff: '자동 압축', off: '꺼짐',
  noteContextWaiting: '답변을 받으면 크기를 표시합니다.', noteCompacted: '압축한 뒤의 크기는 다음 답변부터 표시합니다.',
  noteWindow: 'Claude가 답할 때마다 읽는 전체 양입니다.',
  noteCompact: (size: string) => `${size}쯤에서 지난 대화를 요약본으로 바꿉니다.`,
  noteCompactOff: '가득 차면 새 대화나 직접 압축이 필요합니다.',
  agentTitle: '에이전트', agentPast: '지난 작업', agentFailed: (n: number) => `실패 ${n}`, agentStopped: (n: number) => `중단 ${n}`, agentEnds: { failed: '실패', stopped: '중단됨' },
  agentSide: (run: number, done: number, failed: number, stopped: number) =>
    [run && `${run}개 작동`, done && `${done}개 완료`, failed && `${failed}개 실패`, stopped && `${stopped}개 중단`].filter(Boolean).join(' · '),
  openTasks: '백그라운드 작업', openFiles: '파일', openFailed: '패널을 열지 못했습니다.',
  agentNone: '사용 전', noteAgentNone: '에이전트에 맡긴 작업을 여기에 표시합니다.', tokens: '사용한 토큰', more: '그 밖의 에이전트', count: (n: number) => `${n}개`,
  efforts: { low: '낮음', medium: '중간', high: '높음', xhigh: '엑스트라', max: '최대' } as Record<string, string>,
  previous: '이전 곡', next: '다음 곡', play: '재생', pause: '일시정지', live: '실시간', untitled: '제목 없음',
  date: (d: Date) => `${d.getMonth() + 1}/${d.getDate()}(${'일월화수목금토'[d.getDay()]})`,
  span: (d: number, h: number, m: number) => (d ? `${d}일 ${h}시간` : h ? `${h}시간 ${m}분` : m ? `${m}분` : '1분 미만'),
}

const EN: typeof KO = {
  untilSummary: 'to summary', summaryMade: 'Summarized', summaryBlocked: 'No summary', noSummary: 'No summary', summarizing: 'Summarizing', summarySaved: 'Summary saved', expiresIn: left => `Expires ${left}`,
  soonExpiry: 'Expiring', expired: 'Expired', waiting: 'Waiting', compacted: 'Waiting',
  week: 'Week', session: '5-hour', resetsAt: at => `Resets ${at}`, resetsIn: left => `Resets in ${left}`,
  weekTitle: 'Weekly limit', sessionTitle: '5-hour limit', reset: 'Resets', left: 'Time left', pace: 'At this pace',
  enough: 'Lasts until reset', spent: 'Limit reached', runsOut: at => `Runs out around ${at}`,
  cacheTitle: 'Cache', cacheExpiry: 'Expires', cacheTitleOff: 'Cache (auto summary off)', minutesLeft: m => (m < 1 ? 'Under 1 min left' : `${m} min left`),
  autoSummary: 'Auto summary', around: at => `Around ${at}`, lastMessage: 'Last message',
  fromCache: p => `${p}% read from cache`, nextMessage: 'Next message', usesSummary: 'Uses the summary', reread: 'To read again',
  noteWaiting: 'The time left on the cache appears after a reply.',
  noteReads: 'Claude reads the conversation, files and instructions for every reply.',
  noteCached: 'With the cache, this uses less of your limit.',
  noteSummaryOff: 'After expiry, the full conversation continues with no summary.',
  noteKeep: at => `Send a message before ${at} to keep the full conversation.`,
  noteThenSummary: m => `After ${m} min, Claude starts from a summary of it.`,
  blockedAt: p => `Unavailable (week ${p}%+)`,
  noteBlocked: p => `From ${p}% of the weekly limit, auto summary may not run.`,
  noteBeforeAway: 'Before you step away, write a handover or run /compact.',
  noteSummaryUsed: 'Reading only the summary uses less of your limit.',
  noteSummarizing: 'Claude Code is writing a summary of the conversation so far.',
  noteSaved: 'The next reply may continue from the saved summary.',
  noteSavedUnused: 'Otherwise the conversation, files and instructions are read from scratch.',
  noteSummaryUnknown: 'Could not check whether there is a summary.',
  noteClosed: 'The app or computer may have been off before the summary.',
  noteAsleep: 'The computer may have been asleep at summary time.',
  noteRereadSoon: at => `From ${at}, the conversation, files and instructions are read from scratch.`,
  noteReread: 'The next reply reads the conversation, files and instructions from scratch.',
  noteKept: 'Nothing is lost, but this uses more of your limit.',
  noteShort: 'The longer the conversation, the more this uses.',
  noteFive: 'Past your limit or with an API key, the cache lasts 5 minutes.',
  contextTitle: 'Context', talk: 'Conversation', guides: 'Instructions', system: 'System', untilCompact: 'Until auto compact', compactOff: 'Auto compact', off: 'Off',
  noteContextWaiting: 'The size appears after a reply.', noteCompacted: 'The size after compacting appears with the next reply.',
  noteWindow: 'Everything Claude reads for each reply.',
  noteCompact: size => `Near ${size}, the earlier conversation is replaced with a summary.`,
  noteCompactOff: 'Once it is full, open a new conversation or compact it yourself.',
  agentTitle: 'Agents', agentPast: 'Earlier work', agentFailed: n => `${n} failed`, agentStopped: n => `${n} stopped`, agentEnds: { failed: 'Failed', stopped: 'Stopped' },
  agentSide: (run, done, failed, stopped) =>
    [run && `${run} running`, done && `${done} done`, failed && `${failed} failed`, stopped && `${stopped} stopped`].filter(Boolean).join(' · '),
  openTasks: 'Background tasks', openFiles: 'Files', openFailed: 'Could not open the panel.',
  agentNone: 'None yet', noteAgentNone: 'Agents appear here when Claude hands work to them.', tokens: 'Tokens used', more: 'Other agents', count: n => `${n}`,
  efforts: { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra', max: 'Max' },
  previous: 'Previous track', next: 'Next track', play: 'Play', pause: 'Pause', live: 'Live', untitled: 'Untitled',
  date: d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
  span: (d, h, m) => (d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : m ? `${m}m` : 'Under 1 min'),
}

export type Words = typeof KO

export const wordsOf = (isEnglish: boolean): Words => (isEnglish ? EN : KO)

export function isEnglishFor(language: unknown): boolean {
  if (language === 'en') return true
  if (language !== 'auto') return false
  return !Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith('ko')
}

const pad = (n: number) => String(n).padStart(2, '0')

export const clock = (ms: number) => {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const day = (w: Words, ms: number) => w.date(new Date(ms))

export const span = (w: Words, ms: number) => {
  const m = Math.floor(ms / MINUTE)
  return w.span(Math.floor(m / 1440), Math.floor(m / 60) % 24, m % 60)
}

export const shortSpan = (ms: number) => {
  const m = Math.floor(ms / MINUTE)
  return m < 1 ? '<1m' : m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${pad(m % 60)}m`
}

export const kilo = (tokens: number) => {
  const k = Math.round(tokens / 1000)
  return k >= 1000 ? `${Math.floor(k / 10) / 100}M` : `${k}k`
}

export const kiloFine = (tokens: number) => (tokens < 100_000 ? `${(tokens / 1000).toFixed(1)}k` : kilo(tokens))

export const clean = (text: unknown, max = 80) => {
  const line = String(text ?? '').replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, ' ').replace(/\s+/g, ' ').trim()
  const letters = [...line]
  return letters.length > max ? `${letters.slice(0, max - 1).join('')}…` : line
}
