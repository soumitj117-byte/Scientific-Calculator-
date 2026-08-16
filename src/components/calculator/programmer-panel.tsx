import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  parseInBase,
  getAllBaseRepresentations,
  bitwiseOperate,
  formatInBase,
  ProgrammerError,
  type BitwiseOp,
} from '@/lib/calc/programmer'
import type { IntWidth, NumberBase } from '@/lib/calc/types'

const WIDTHS: { value: IntWidth; label: string }[] = [
  { value: 8, label: 'BYTE' },
  { value: 16, label: 'SHORT' },
  { value: 32, label: 'INT' },
  { value: 64, label: 'LONG' },
]

const BASES: { value: NumberBase; label: string; digits: string; prefix: string }[] = [
  { value: 2, label: 'BIN', digits: '01', prefix: '0b' },
  { value: 8, label: 'OCT', digits: '01234567', prefix: '0o' },
  { value: 10, label: 'DEC', digits: '0123456789', prefix: '' },
  { value: 16, label: 'HEX', digits: '0123456789ABCDEF', prefix: '0x' },
]

const HEX_EXTRA = ['A', 'B', 'C', 'D', 'E', 'F']

export function ProgrammerPanel() {
  const [inputValue, setInputValue] = useState('0')
  const [base, setBase] = useState<NumberBase>(10)
  const [width, setWidth] = useState<IntWidth>(32)
  const [pendingOp, setPendingOp] = useState<BitwiseOp | null>(null)
  const [operandA, setOperandA] = useState<bigint | null>(null)
  const [error, setError] = useState<string | null>(null)

  const parsedValue = useMemo(() => {
    try {
      const v = parseInBase(inputValue, base)
      setError(null)
      return v
    } catch (err) {
      if (err instanceof ProgrammerError) setError(err.message)
      return 0n
    }
  }, [inputValue, base])

  const reps = useMemo(() => getAllBaseRepresentations(parsedValue, width), [parsedValue, width])

  const appendDigit = (d: string) => {
    setInputValue((prev) => (prev === '0' ? d : prev + d))
  }

  const clear = () => {
    setInputValue('0')
    setPendingOp(null)
    setOperandA(null)
    setError(null)
  }

  const backspace = () => {
    setInputValue((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'))
  }

  const applyBitwise = (op: BitwiseOp) => {
    if (op === 'NOT') {
      const result = bitwiseOperate('NOT', parsedValue, width)
      setInputValue(result.toString())
      setBase(10)
      return
    }
    // Two-operand ops: stash first operand, wait for second
    setOperandA(parsedValue)
    setPendingOp(op)
    setInputValue('0')
  }

  const computeBitwise = () => {
    if (pendingOp && operandA !== null) {
      const result = bitwiseOperate(pendingOp, operandA, width, parsedValue)
      setInputValue(result.toString())
      setBase(10)
      setPendingOp(null)
      setOperandA(null)
    }
  }

  const currentBaseConfig = BASES.find((b) => b.value === base)!
  const allowedDigits = new Set(currentBaseConfig.digits.split(''))

  return (
    <div className="space-y-3">
      {/* Base representations */}
      <div className="rounded-xl bg-display text-display-foreground p-3 sm:p-4 space-y-1.5 font-mono">
        {BASES.map((b) => {
          const value =
            b.value === 2
              ? reps.binary
              : b.value === 8
                ? reps.octal
                : b.value === 10
                  ? reps.signed
                  : reps.hexadecimal
          return (
            <div key={b.value} className="flex items-center justify-between text-sm sm:text-base">
              <span className="text-display-foreground/60 text-xs w-14">{b.label}</span>
              <span className="truncate text-right font-semibold">{value || '0'}</span>
            </div>
          )
        })}
        <div className="pt-1.5 mt-1.5 border-t border-display-foreground/15 flex items-center justify-between text-xs text-display-foreground/70">
          <span>Unsigned</span>
          <span>{reps.unsigned}</span>
        </div>
        {pendingOp && (
          <div className="pt-1 text-xs text-display-foreground/60">
            Pending: {operandA?.toString()} {pendingOp} …
          </div>
        )}
        {error && <div className="text-destructive text-xs pt-1">{error}</div>}
      </div>

      {/* Width selector */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
          Integer width
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {WIDTHS.map((w) => (
            <Button
              key={w.value}
              variant={w.value === width ? 'keyOp' : 'keyFn'}
              size="keySmall"
              onClick={() => setWidth(w.value)}
              aria-pressed={w.value === width}
            >
              {w.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Base selector */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
          Input base
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {BASES.map((b) => (
            <Button
              key={b.value}
              variant={b.value === base ? 'keyOp' : 'keyFn'}
              size="keySmall"
              onClick={() => {
                // Reinterpret current decimal value in the new base's digit entry
                setInputValue(formatInBase(parsedValue, b.value, width).replace(/^0[bxo]/i, ''))
                setBase(b.value)
              }}
              aria-pressed={b.value === base}
            >
              {b.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Bitwise ops */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
          Bitwise
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {(['AND', 'OR', 'XOR', 'NOT', 'LSH', 'RSH'] as BitwiseOp[]).map((op) => (
            <Button key={op} variant="keyFn" size="keySmall" onClick={() => applyBitwise(op)}>
              {op}
            </Button>
          ))}
        </div>
      </div>

      {/* Hex digit pad (shown when relevant) */}
      {base === 16 && (
        <div className="grid grid-cols-6 gap-1.5">
          {HEX_EXTRA.map((d) => (
            <Button key={d} variant="key" size="keySmall" onClick={() => appendDigit(d)}>
              {d}
            </Button>
          ))}
        </div>
      )}

      {/* Numeric pad */}
      <div className="grid grid-cols-4 gap-1.5">
        {['7', '8', '9'].map((d) => (
          <Button
            key={d}
            variant="key"
            size="key"
            disabled={!allowedDigits.has(d)}
            onClick={() => appendDigit(d)}
          >
            {d}
          </Button>
        ))}
        <Button variant="keyFn" size="key" onClick={backspace} aria-label="Backspace">
          ⌫
        </Button>
        {['4', '5', '6'].map((d) => (
          <Button
            key={d}
            variant="key"
            size="key"
            disabled={!allowedDigits.has(d)}
            onClick={() => appendDigit(d)}
          >
            {d}
          </Button>
        ))}
        <Button variant="keyFn" size="key" onClick={clear} aria-label="Clear">
          C
        </Button>
        {['1', '2', '3'].map((d) => (
          <Button
            key={d}
            variant="key"
            size="key"
            disabled={!allowedDigits.has(d)}
            onClick={() => appendDigit(d)}
          >
            {d}
          </Button>
        ))}
        <Button
          variant="keyOp"
          size="key"
          onClick={computeBitwise}
          disabled={!pendingOp}
          className={cn('row-span-1')}
          aria-label="Compute"
        >
          =
        </Button>
        <Button variant="key" size="key" className="col-span-3" onClick={() => appendDigit('0')}>
          0
        </Button>
      </div>
    </div>
  )
}
