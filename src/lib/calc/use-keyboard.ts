import { useEffect } from 'react'
import type { AppMode } from './types'

interface KeyboardHandlers {
  mode: AppMode
  onInput: (value: string) => void
  onEquals: () => void
  onClear: () => void
  onBackspace: () => void
}

const DIGIT_AND_OP_KEYS = new Set(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '-', '*', '/', '%', '(', ')', '.'])

export function useCalculatorKeyboard({ mode, onInput, onEquals, onClear, onBackspace }: KeyboardHandlers) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Don't hijack keystrokes when the user is typing into a text input
      // (e.g. graph function fields, trace input) — only the scientific
      // keypad itself should respond to bare keyboard shortcuts.
      const target = e.target as HTMLElement
      const isTextInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA'
      if (isTextInput) return

      if (mode !== 'scientific') return

      const key = e.key

      if (DIGIT_AND_OP_KEYS.has(key)) {
        e.preventDefault()
        onInput(key)
        return
      }

      switch (key) {
        case 'Enter':
        case '=':
          e.preventDefault()
          onEquals()
          break
        case 'Escape':
          e.preventDefault()
          onClear()
          break
        case 'Backspace':
          e.preventDefault()
          onBackspace()
          break
        case 's':
          onInput('sin(')
          break
        case 'c':
          onInput('cos(')
          break
        case 't':
          onInput('tan(')
          break
        case 'l':
          onInput('ln(')
          break
        case 'p':
          onInput('pi')
          break
        case 'e':
          onInput('e')
          break
        case '^':
          onInput('^')
          break
        case 'r':
          onInput('sqrt(')
          break
        case 'f':
          onInput('!')
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mode, onInput, onEquals, onClear, onBackspace])
}
