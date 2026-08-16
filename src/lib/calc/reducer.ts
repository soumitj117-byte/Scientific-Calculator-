import type {
  AngleMode,
  AppMode,
  CalcState,
  GraphFunction,
  GraphViewport,
  HistoryEntry,
  IntWidth,
  NumberBase,
} from './types'
import { evaluateExpression, formatResult } from './evaluate'
import { defaultViewport, zoomViewport, panViewport } from './graph'
import { generateId } from '../utils'

const GRAPH_COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899']

export function createInitialState(): CalcState {
  return {
    mode: 'scientific',
    expression: '',
    preview: '',
    error: null,
    angleMode: 'DEG',
    memory: null,
    ans: null,
    history: [],
    theme: 'light',

    programmerValue: '0',
    programmerBase: 10,
    intWidth: 32,

    graphFunctions: [{ id: generateId(), expression: 'x^2', color: GRAPH_COLORS[0], visible: true }],
    graphViewport: defaultViewport(),
    traceX: '',
  }
}

export type CalcAction =
  | { type: 'SET_MODE'; mode: AppMode }
  | { type: 'INPUT'; value: string }
  | { type: 'BACKSPACE' }
  | { type: 'CLEAR' }
  | { type: 'CLEAR_ENTRY' }
  | { type: 'EQUALS' }
  | { type: 'SET_ANGLE_MODE'; angleMode: AngleMode }
  | { type: 'TOGGLE_SIGN' }
  | { type: 'MEMORY_CLEAR' }
  | { type: 'MEMORY_RECALL' }
  | { type: 'MEMORY_ADD' }
  | { type: 'MEMORY_SUBTRACT' }
  | { type: 'MEMORY_STORE' }
  | { type: 'LOAD_HISTORY'; entry: HistoryEntry }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'SET_THEME'; theme: 'light' | 'dark' }
  | { type: 'HYDRATE'; state: Partial<CalcState> }
  // Programmer mode
  | { type: 'SET_PROGRAMMER_VALUE'; value: string }
  | { type: 'SET_PROGRAMMER_BASE'; base: NumberBase }
  | { type: 'SET_INT_WIDTH'; width: IntWidth }
  | { type: 'PROGRAMMER_INPUT_DIGIT'; digit: string }
  | { type: 'PROGRAMMER_BITWISE'; op: 'AND' | 'OR' | 'XOR' | 'NOT' | 'LSH' | 'RSH'; operand?: string }
  | { type: 'PROGRAMMER_CLEAR' }
  // Graphing mode
  | { type: 'ADD_GRAPH_FUNCTION' }
  | { type: 'UPDATE_GRAPH_FUNCTION'; id: string; expression: string }
  | { type: 'REMOVE_GRAPH_FUNCTION'; id: string }
  | { type: 'TOGGLE_GRAPH_FUNCTION'; id: string }
  | { type: 'SET_GRAPH_VIEWPORT'; viewport: GraphViewport }
  | { type: 'ZOOM_GRAPH'; factor: number }
  | { type: 'PAN_GRAPH'; dx: number; dy: number }
  | { type: 'RESET_GRAPH_VIEW' }
  | { type: 'CLEAR_GRAPH' }
  | { type: 'SET_TRACE_X'; value: string }

function computePreview(expression: string, state: CalcState): { preview: string; error: string | null } {
  if (!expression.trim()) return { preview: '', error: null }
  const result = evaluateExpression(expression, { angleMode: state.angleMode, ans: state.ans })
  if (result.ok) {
    return { preview: result.formatted, error: null }
  }
  // Don't show noisy errors while the user is still mid-typing something
  // that merely looks incomplete (e.g. trailing operator/open paren).
  return { preview: '', error: null }
}

export function calcReducer(state: CalcState, action: CalcAction): CalcState {
  switch (action.type) {
    case 'SET_MODE':
      return { ...state, mode: action.mode }

    case 'INPUT': {
      const expression = state.expression + action.value
      const { preview } = computePreview(expression, state)
      return { ...state, expression, preview, error: null }
    }

    case 'BACKSPACE': {
      const expression = state.expression.slice(0, -1)
      const { preview } = computePreview(expression, state)
      return { ...state, expression, preview, error: null }
    }

    case 'CLEAR':
    case 'CLEAR_ENTRY':
      return { ...state, expression: '', preview: '', error: null }

    case 'EQUALS': {
      if (!state.expression.trim()) return state
      const result = evaluateExpression(state.expression, { angleMode: state.angleMode, ans: state.ans })
      if (!result.ok) {
        return { ...state, error: result.error, preview: '' }
      }
      const entry: HistoryEntry = {
        id: generateId(),
        expression: state.expression,
        result: result.formatted,
        timestamp: Date.now(),
        mode: state.mode,
      }
      return {
        ...state,
        expression: result.formatted,
        preview: '',
        error: null,
        ans: result.value,
        history: [entry, ...state.history].slice(0, 200),
      }
    }

    case 'SET_ANGLE_MODE': {
      const { preview } = computePreview(state.expression, { ...state, angleMode: action.angleMode })
      return { ...state, angleMode: action.angleMode, preview }
    }

    case 'TOGGLE_SIGN': {
      if (!state.expression) return state
      // If expression is a plain number (or ends with one), toggle sign of last number token
      const match = state.expression.match(/(-?\d+\.?\d*)$/)
      if (match) {
        const numStr = match[1]
        const start = state.expression.length - numStr.length
        const toggled = numStr.startsWith('-') ? numStr.slice(1) : `-${numStr}`
        const expression = state.expression.slice(0, start) + toggled
        const { preview } = computePreview(expression, state)
        return { ...state, expression, preview }
      }
      return state
    }

    case 'MEMORY_CLEAR':
      return { ...state, memory: null }

    case 'MEMORY_RECALL': {
      if (state.memory === null) return state
      return { ...state, expression: state.expression + formatResult(state.memory) }
    }

    case 'MEMORY_ADD': {
      const current = evaluateExpression(state.expression || state.preview || '0', {
        angleMode: state.angleMode,
        ans: state.ans,
      })
      const currentVal = current.ok ? current.value : Number(state.expression) || 0
      return { ...state, memory: (state.memory ?? 0) + currentVal }
    }

    case 'MEMORY_SUBTRACT': {
      const current = evaluateExpression(state.expression || state.preview || '0', {
        angleMode: state.angleMode,
        ans: state.ans,
      })
      const currentVal = current.ok ? current.value : Number(state.expression) || 0
      return { ...state, memory: (state.memory ?? 0) - currentVal }
    }

    case 'MEMORY_STORE': {
      const current = evaluateExpression(state.expression || '0', { angleMode: state.angleMode, ans: state.ans })
      if (!current.ok) return state
      return { ...state, memory: current.value }
    }

    case 'LOAD_HISTORY':
      return { ...state, expression: action.entry.expression, preview: '', error: null }

    case 'CLEAR_HISTORY':
      return { ...state, history: [] }

    case 'SET_THEME':
      return { ...state, theme: action.theme }

    case 'HYDRATE':
      return { ...state, ...action.state }

    // ---- Programmer mode ----
    case 'SET_PROGRAMMER_VALUE':
      return { ...state, programmerValue: action.value }

    case 'SET_PROGRAMMER_BASE':
      return { ...state, programmerBase: action.base }

    case 'SET_INT_WIDTH':
      return { ...state, intWidth: action.width }

    case 'PROGRAMMER_INPUT_DIGIT': {
      const next = state.programmerValue === '0' ? action.digit : state.programmerValue + action.digit
      return { ...state, programmerValue: next }
    }

    case 'PROGRAMMER_CLEAR':
      return { ...state, programmerValue: '0' }

    // ---- Graphing mode ----
    case 'ADD_GRAPH_FUNCTION': {
      const color = GRAPH_COLORS[state.graphFunctions.length % GRAPH_COLORS.length]
      const newFn: GraphFunction = { id: generateId(), expression: '', color, visible: true }
      return { ...state, graphFunctions: [...state.graphFunctions, newFn] }
    }

    case 'UPDATE_GRAPH_FUNCTION':
      return {
        ...state,
        graphFunctions: state.graphFunctions.map((f) =>
          f.id === action.id ? { ...f, expression: action.expression } : f,
        ),
      }

    case 'REMOVE_GRAPH_FUNCTION':
      return { ...state, graphFunctions: state.graphFunctions.filter((f) => f.id !== action.id) }

    case 'TOGGLE_GRAPH_FUNCTION':
      return {
        ...state,
        graphFunctions: state.graphFunctions.map((f) =>
          f.id === action.id ? { ...f, visible: !f.visible } : f,
        ),
      }

    case 'SET_GRAPH_VIEWPORT':
      return { ...state, graphViewport: action.viewport }

    case 'ZOOM_GRAPH':
      return { ...state, graphViewport: zoomViewport(state.graphViewport, action.factor) }

    case 'PAN_GRAPH':
      return { ...state, graphViewport: panViewport(state.graphViewport, action.dx, action.dy) }

    case 'RESET_GRAPH_VIEW':
      return { ...state, graphViewport: defaultViewport() }

    case 'CLEAR_GRAPH':
      return { ...state, graphFunctions: [], graphViewport: defaultViewport() }

    case 'SET_TRACE_X':
      return { ...state, traceX: action.value }

    default:
      return state
  }
}
