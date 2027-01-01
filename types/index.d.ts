export type Tone = 'plain' | 'dim' | 'yellow' | 'orange' | 'red' | 'blue' | 'purple' | 'green'
export type DotTone = 'blue' | 'orange' | 'calm'

export type CardRow = { label: string; value: string; dot?: DotTone }
export type Card = {
  title: string
  side: string
  bar?: { share: number; dot: DotTone }[]
  rows: CardRow[]
  notes?: string[]
}

export type Dial = { percent: number; ring: Tone; icon: Tone; parts?: number; marks?: number[]; isSolid?: boolean }
export type Cell = { dial: Dial; value: string; tone: Tone; name: string; card: Card }

export type Limits = {
  week?: { percent: number; note: string; card: Card }
  scoped?: { name: string; percent: number; note: string }
  session?: { percent: number; left: string; note: string; card: Card }
}

export type Band = {
  isEnglish: boolean
  limits: Limits
  agent: Cell
  cache: Cell
  context: Cell
}

export type Track = {
  id: string
  title: string
  artist: string
  album: string
  app: string
  playing: boolean
  position: number
  at: number
  length: number
  next: boolean
  previous: boolean
}

export type Cover = { id: string; jpeg: string }
export type Music = { track: Track; cover: Cover | null }

export type AgentRow = {
  id: string
  model: string
  effort: string
  task: string
  startedAt: number
  endedAt: number | null
  tokens: number
  end?: 'failed' | 'stopped'
}

export type AgentBatch = { session: string; since: number; agents: AgentRow[]; past: AgentRow[] }

declare module 'claude-code' {
  interface PluginState {
    'byom-status': {
      band: Shaped<Band | null>
      track: Shaped<Track | null>
      cover: Shaped<Cover | null>
      batch: Shaped<AgentBatch | null>
      presses: Shaped<number>
    }
  }
}
