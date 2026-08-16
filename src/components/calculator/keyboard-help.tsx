import { useState } from 'react'
import { Keyboard, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

const SHORTCUTS: [string, string][] = [
  ['0-9', 'Digits'],
  ['+ - * /', 'Operators'],
  ['%', 'Modulo'],
  ['( )', 'Parentheses'],
  ['.', 'Decimal point'],
  ['Enter / =', 'Calculate'],
  ['Escape', 'Clear'],
  ['Backspace', 'Delete last character'],
  ['s', 'sin('],
  ['c', 'cos('],
  ['t', 'tan('],
  ['l', 'ln('],
  ['p', 'π'],
  ['e', 'e'],
  ['^', 'Power'],
  ['r', '√ (square root)'],
  ['f', 'Factorial (!)'],
]

export function KeyboardHelp() {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Keyboard shortcuts help"
        className="gap-1.5 text-xs text-muted-foreground"
      >
        <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
        Shortcuts
      </Button>
      {open && (
        <div className="absolute right-0 z-30 mt-1 w-64 rounded-lg border border-border bg-popover p-3 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold">Keyboard shortcuts</p>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setOpen(false)} aria-label="Close">
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
            {SHORTCUTS.map(([key, desc]) => (
              <div key={key} className="contents">
                <dt className="font-mono font-semibold text-foreground">{key}</dt>
                <dd className="text-muted-foreground">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  )
}
