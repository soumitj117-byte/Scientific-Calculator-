import { Button } from '@/components/ui/button'
import { Delete } from 'lucide-react'

interface KeypadProps {
  onInput: (value: string) => void
  onEquals: () => void
  onClear: () => void
  onBackspace: () => void
  onToggleSign: () => void
}

interface KeyDef {
  label: string
  value?: string
  action?: 'equals' | 'clear' | 'backspace' | 'sign'
  variant: 'key' | 'keyOp' | 'keyFn'
  aria: string
}

const ROW1: KeyDef[] = [
  { label: 'C', action: 'clear', variant: 'keyFn', aria: 'Clear' },
  { label: '(', value: '(', variant: 'keyFn', aria: 'Open parenthesis' },
  { label: ')', value: ')', variant: 'keyFn', aria: 'Close parenthesis' },
  { label: '÷', value: '/', variant: 'keyOp', aria: 'Divide' },
]

const DIGIT_ROWS: KeyDef[][] = [
  [
    { label: '7', value: '7', variant: 'key', aria: 'Seven' },
    { label: '8', value: '8', variant: 'key', aria: 'Eight' },
    { label: '9', value: '9', variant: 'key', aria: 'Nine' },
    { label: '×', value: '*', variant: 'keyOp', aria: 'Multiply' },
  ],
  [
    { label: '4', value: '4', variant: 'key', aria: 'Four' },
    { label: '5', value: '5', variant: 'key', aria: 'Five' },
    { label: '6', value: '6', variant: 'key', aria: 'Six' },
    { label: '−', value: '-', variant: 'keyOp', aria: 'Subtract' },
  ],
  [
    { label: '1', value: '1', variant: 'key', aria: 'One' },
    { label: '2', value: '2', variant: 'key', aria: 'Two' },
    { label: '3', value: '3', variant: 'key', aria: 'Three' },
    { label: '+', value: '+', variant: 'keyOp', aria: 'Add' },
  ],
]

const LAST_ROW: KeyDef[] = [
  { label: '±', action: 'sign', variant: 'keyFn', aria: 'Toggle sign' },
  { label: '0', value: '0', variant: 'key', aria: 'Zero' },
  { label: '.', value: '.', variant: 'key', aria: 'Decimal point' },
  { label: '=', action: 'equals', variant: 'keyOp', aria: 'Equals' },
]

export function Keypad({ onInput, onEquals, onClear, onBackspace, onToggleSign }: KeypadProps) {
  const handleKey = (key: KeyDef) => {
    switch (key.action) {
      case 'equals':
        onEquals()
        break
      case 'clear':
        onClear()
        break
      case 'sign':
        onToggleSign()
        break
      default:
        if (key.value) onInput(key.value)
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-4 gap-1.5">
        {ROW1.map((k) => (
          <Button key={k.label} variant={k.variant} size="key" onClick={() => handleKey(k)} aria-label={k.aria}>
            {k.label}
          </Button>
        ))}
        <Button
          variant="keyFn"
          size="key"
          onClick={onBackspace}
          aria-label="Backspace"
          className="col-span-4 sm:hidden"
        >
          <Delete className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>

      {DIGIT_ROWS.map((row, i) => (
        <div className="grid grid-cols-4 gap-1.5" key={i}>
          {row.map((k) => (
            <Button key={k.label} variant={k.variant} size="key" onClick={() => handleKey(k)} aria-label={k.aria}>
              {k.label}
            </Button>
          ))}
        </div>
      ))}

      <div className="grid grid-cols-4 gap-1.5">
        {LAST_ROW.map((k) => (
          <Button key={k.label} variant={k.variant} size="key" onClick={() => handleKey(k)} aria-label={k.aria}>
            {k.label}
          </Button>
        ))}
      </div>
    </div>
  )
}
