import type { CalcState } from './types'

const STORAGE_KEY = 'sci-calc:session-v1'
const THEME_KEY = 'sci-calc:theme'

export interface PersistedState {
  history: CalcState['history']
  memory: CalcState['memory']
  ans: CalcState['ans']
  angleMode: CalcState['angleMode']
  intWidth: CalcState['intWidth']
  programmerBase: CalcState['programmerBase']
}

export function loadPersistedState(): Partial<CalcState> | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as Partial<CalcState>
  } catch {
    return null
  }
}

export function savePersistedState(state: CalcState): void {
  try {
    const toSave: PersistedState = {
      history: state.history,
      memory: state.memory,
      ans: state.ans,
      angleMode: state.angleMode,
      intWidth: state.intWidth,
      programmerBase: state.programmerBase,
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
  } catch {
    // Storage may be unavailable (private browsing, quota) — fail silently.
  }
}

export function loadTheme(): 'light' | 'dark' | null {
  try {
    const t = localStorage.getItem(THEME_KEY)
    return t === 'light' || t === 'dark' ? t : null
  } catch {
    return null
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // ignore
  }
}
