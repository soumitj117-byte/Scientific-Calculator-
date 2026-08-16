// Core shared types for the calculator engine and UI state.

export type AppMode = 'scientific' | 'programmer' | 'graphing'

export type AngleMode = 'DEG' | 'RAD' | 'GRAD'

export type IntWidth = 8 | 16 | 32 | 64

export type NumberBase = 2 | 8 | 10 | 16

export interface HistoryEntry {
  id: string
  expression: string
  result: string
  timestamp: number
  mode: AppMode
}

export interface EvalSuccess {
  ok: true
  value: number
  formatted: string
}

export interface EvalFailure {
  ok: false
  error: string
}

export type EvalResult = EvalSuccess | EvalFailure

export interface GraphFunction {
  id: string
  expression: string
  color: string
  visible: boolean
}

export interface GraphViewport {
  xMin: number
  xMax: number
  yMin: number
  yMax: number
}

export interface GraphPoint {
  x: number
  y: number | null // null marks a break in the line (discontinuity / undefined)
}

export interface TraceResult {
  functionId: string
  expression: string
  x: number
  y: number | null
}

export interface CalcState {
  mode: AppMode
  expression: string
  preview: string
  error: string | null
  angleMode: AngleMode
  memory: number | null
  ans: number | null
  history: HistoryEntry[]
  theme: 'light' | 'dark'

  // Programmer mode
  programmerValue: string // stored as decimal string (BigInt-safe)
  programmerBase: NumberBase
  intWidth: IntWidth

  // Graphing mode
  graphFunctions: GraphFunction[]
  graphViewport: GraphViewport
  traceX: string
}
