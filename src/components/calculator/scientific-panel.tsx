import { Button } from '@/components/ui/button'
import type { AngleMode } from '@/lib/calc/types'
import { cn } from '@/lib/utils'

interface ScientificPanelProps {
  onInput: (value: string) => void
  angleMode: AngleMode
  onAngleModeChange: (mode: AngleMode) => void
}

interface FnKey {
  label: string
  insert: string
  aria: string
}

const TRIG: FnKey[] = [
  { label: 'sin', insert: 'sin(', aria: 'Sine' },
  { label: 'cos', insert: 'cos(', aria: 'Cosine' },
  { label: 'tan', insert: 'tan(', aria: 'Tangent' },
  { label: 'sin⁻¹', insert: 'asin(', aria: 'Inverse sine' },
  { label: 'cos⁻¹', insert: 'acos(', aria: 'Inverse cosine' },
  { label: 'tan⁻¹', insert: 'atan(', aria: 'Inverse tangent' },
]

const HYPERBOLIC: FnKey[] = [
  { label: 'sinh', insert: 'sinh(', aria: 'Hyperbolic sine' },
  { label: 'cosh', insert: 'cosh(', aria: 'Hyperbolic cosine' },
  { label: 'tanh', insert: 'tanh(', aria: 'Hyperbolic tangent' },
  { label: 'sinh⁻¹', insert: 'asinh(', aria: 'Inverse hyperbolic sine' },
  { label: 'cosh⁻¹', insert: 'acosh(', aria: 'Inverse hyperbolic cosine' },
  { label: 'tanh⁻¹', insert: 'atanh(', aria: 'Inverse hyperbolic tangent' },
]

const LOGS: FnKey[] = [
  { label: 'ln', insert: 'ln(', aria: 'Natural log' },
  { label: 'log₁₀', insert: 'log10(', aria: 'Log base 10' },
  { label: 'log₂', insert: 'log2(', aria: 'Log base 2' },
]

const POWERS: FnKey[] = [
  { label: 'x²', insert: '²', aria: 'Square' },
  { label: 'x³', insert: '³', aria: 'Cube' },
  { label: 'xʸ', insert: '^', aria: 'Power' },
  { label: '√x', insert: 'sqrt(', aria: 'Square root' },
  { label: '∛x', insert: 'cbrt(', aria: 'Cube root' },
  { label: 'ⁿ√x', insert: 'nthRoot(', aria: 'Nth root' },
  { label: '1/x', insert: '1/', aria: 'Reciprocal' },
  { label: 'eˣ', insert: 'exp(', aria: 'e to the power' },
]

const COMBINATORICS: FnKey[] = [
  { label: 'n!', insert: '!', aria: 'Factorial' },
  { label: 'nPr', insert: 'P', aria: 'Permutations' },
  { label: 'nCr', insert: 'C', aria: 'Combinations' },
]

const CONSTANTS: FnKey[] = [
  { label: 'π', insert: 'pi', aria: 'Pi' },
  { label: 'e', insert: 'e', aria: "Euler's number" },
  { label: 'φ', insert: 'phi', aria: 'Golden ratio' },
]

const MISC: FnKey[] = [
  { label: 'mod', insert: '%', aria: 'Modulo' },
  { label: 'Ans', insert: 'ans', aria: 'Previous answer' },
]

function FnGroup({ title, keys, onInput }: { title: string; keys: FnKey[]; onInput: (v: string) => void }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 px-0.5">
        {title}
      </p>
      <div className="grid grid-cols-3 gap-1.5">
        {keys.map((k) => (
          <Button
            key={k.label}
            variant="keyFn"
            size="keySmall"
            onClick={() => onInput(k.insert)}
            aria-label={k.aria}
          >
            {k.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

export function ScientificPanel({ onInput, angleMode, onAngleModeChange }: ScientificPanelProps) {
  const angleModes: AngleMode[] = ['DEG', 'RAD', 'GRAD']

  return (
    <div className="space-y-2.5">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1 px-0.5">
          Angle mode
        </p>
        <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Angle mode">
          {angleModes.map((m) => (
            <Button
              key={m}
              variant={m === angleMode ? 'keyOp' : 'keyFn'}
              size="keySmall"
              role="radio"
              aria-checked={m === angleMode}
              onClick={() => onAngleModeChange(m)}
              className={cn(m === angleMode && 'ring-2 ring-ring ring-offset-1 ring-offset-background')}
            >
              {m}
            </Button>
          ))}
        </div>
      </div>

      <FnGroup title="Trigonometry" keys={TRIG} onInput={onInput} />
      <FnGroup title="Hyperbolic" keys={HYPERBOLIC} onInput={onInput} />
      <FnGroup title="Logarithms" keys={LOGS} onInput={onInput} />
      <FnGroup title="Powers & Roots" keys={POWERS} onInput={onInput} />
      <FnGroup title="Combinatorics" keys={COMBINATORICS} onInput={onInput} />
      <FnGroup title="Constants" keys={CONSTANTS} onInput={onInput} />
      <FnGroup title="Other" keys={MISC} onInput={onInput} />
    </div>
  )
}
