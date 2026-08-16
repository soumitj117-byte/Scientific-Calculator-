import { useEffect, useReducer } from 'react'
import { calcReducer, createInitialState } from '@/lib/calc/reducer'
import { loadPersistedState, savePersistedState, loadTheme, saveTheme } from '@/lib/calc/persistence'
import { useCalculatorKeyboard } from '@/lib/calc/use-keyboard'
import { ModeSelector } from './mode-selector'
import { Display } from './display'
import { Keypad } from './keypad'
import { MemoryControls } from './memory-controls'
import { ScientificPanel } from './scientific-panel'
import { ProgrammerPanel } from './programmer-panel'
import { GraphPanel } from './graph-panel'
import { HistoryTape } from './history-tape'
import { KeyboardHelp } from './keyboard-help'
import type { HistoryEntry } from '@/lib/calc/types'

export function Calculator() {
  const [state, dispatch] = useReducer(calcReducer, undefined, () => {
    const initial = createInitialState()
    const persisted = loadPersistedState()
    const theme = loadTheme()
    return {
      ...initial,
      ...(persisted ?? {}),
      theme: theme ?? initial.theme,
    }
  })

  // Persist relevant state to sessionStorage/localStorage
  useEffect(() => {
    savePersistedState(state)
  }, [state.history, state.memory, state.ans, state.angleMode, state.intWidth, state.programmerBase])

  useEffect(() => {
    saveTheme(state.theme)
    document.documentElement.classList.toggle('dark', state.theme === 'dark')
  }, [state.theme])

  useCalculatorKeyboard({
    mode: state.mode,
    onInput: (value) => dispatch({ type: 'INPUT', value }),
    onEquals: () => dispatch({ type: 'EQUALS' }),
    onClear: () => dispatch({ type: 'CLEAR' }),
    onBackspace: () => dispatch({ type: 'BACKSPACE' }),
  })

  const handleHistorySelect = (entry: HistoryEntry) => {
    dispatch({ type: 'LOAD_HISTORY', entry })
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-3 py-4 sm:px-6 sm:py-6">
      <ModeSelector
        mode={state.mode}
        onModeChange={(mode) => dispatch({ type: 'SET_MODE', mode })}
        theme={state.theme}
        onThemeToggle={() => dispatch({ type: 'SET_THEME', theme: state.theme === 'light' ? 'dark' : 'light' })}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4">
        <div className="rounded-2xl border border-border bg-card p-3 sm:p-5 shadow-sm">
          {state.mode === 'scientific' && (
            <>
              <div className="flex items-center justify-between mb-1">
                <h1 className="text-sm font-semibold text-muted-foreground">Scientific Calculator</h1>
                <KeyboardHelp />
              </div>
              <Display
                expression={state.expression}
                preview={state.preview}
                error={state.error}
                angleMode={state.angleMode}
                hasMemory={state.memory !== null}
              />
              <MemoryControls
                hasMemory={state.memory !== null}
                onMemoryClear={() => dispatch({ type: 'MEMORY_CLEAR' })}
                onMemoryRecall={() => dispatch({ type: 'MEMORY_RECALL' })}
                onMemoryAdd={() => dispatch({ type: 'MEMORY_ADD' })}
                onMemorySubtract={() => dispatch({ type: 'MEMORY_SUBTRACT' })}
                onMemoryStore={() => dispatch({ type: 'MEMORY_STORE' })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-3">
                <Keypad
                  onInput={(value) => dispatch({ type: 'INPUT', value })}
                  onEquals={() => dispatch({ type: 'EQUALS' })}
                  onClear={() => dispatch({ type: 'CLEAR' })}
                  onBackspace={() => dispatch({ type: 'BACKSPACE' })}
                  onToggleSign={() => dispatch({ type: 'TOGGLE_SIGN' })}
                />
                <ScientificPanel
                  onInput={(value) => dispatch({ type: 'INPUT', value })}
                  angleMode={state.angleMode}
                  onAngleModeChange={(angleMode) => dispatch({ type: 'SET_ANGLE_MODE', angleMode })}
                />
              </div>
            </>
          )}

          {state.mode === 'programmer' && (
            <>
              <h1 className="text-sm font-semibold text-muted-foreground mb-3">Programmer Calculator</h1>
              <ProgrammerPanel />
            </>
          )}

          {state.mode === 'graphing' && (
            <>
              <h1 className="text-sm font-semibold text-muted-foreground mb-3">Graphing Calculator</h1>
              <GraphPanel
                functions={state.graphFunctions}
                viewport={state.graphViewport}
                onAddFunction={() => dispatch({ type: 'ADD_GRAPH_FUNCTION' })}
                onUpdateFunction={(id, expression) => dispatch({ type: 'UPDATE_GRAPH_FUNCTION', id, expression })}
                onRemoveFunction={(id) => dispatch({ type: 'REMOVE_GRAPH_FUNCTION', id })}
                onToggleFunction={(id) => dispatch({ type: 'TOGGLE_GRAPH_FUNCTION', id })}
                onZoom={(factor) => dispatch({ type: 'ZOOM_GRAPH', factor })}
                onPan={(dx, dy) => dispatch({ type: 'PAN_GRAPH', dx, dy })}
                onResetView={() => dispatch({ type: 'RESET_GRAPH_VIEW' })}
                onClearAll={() => dispatch({ type: 'CLEAR_GRAPH' })}
              />
            </>
          )}
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <HistoryTape
            history={state.history}
            onSelect={handleHistorySelect}
            onClear={() => dispatch({ type: 'CLEAR_HISTORY' })}
          />
        </div>
      </div>
    </div>
  )
}
