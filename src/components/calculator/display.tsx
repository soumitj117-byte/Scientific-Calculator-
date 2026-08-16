import { prettifyExpression } from '@/lib/calc/formatter'
import { cn } from '@/lib/utils'
import type { AngleMode } from '@/lib/calc/types'

interface DisplayProps {
  expression: string
  preview: string
  error: string | null
  angleMode: AngleMode
  hasMemory: boolean
}

export function Display({ expression, preview, error, angleMode, hasMemory }: DisplayProps) {
  return (
    <div
      className="rounded-xl bg-display text-display-foreground px-4 py-4 sm:px-5 sm:py-5 mb-3 shadow-inner"
      role="status"
      aria-live="polite"
      aria-label="Calculator display"
    >
      <div className="flex items-center justify-between text-xs mb-2 h-4 text-display-foreground/60 font-medium tracking-wide">
        <div className="flex items-center gap-2">
          <span aria-label={`Angle mode: ${angleMode}`}>{angleMode}</span>
          {hasMemory && (
            <span aria-label="Memory has a stored value" className="rounded bg-display-foreground/15 px-1.5">
              M
            </span>
          )}
        </div>
      </div>

      <div className="min-h-[1.75rem] sm:min-h-[2rem] font-mono text-lg sm:text-xl text-display-foreground/70 break-all text-right overflow-x-auto no-scrollbar">
        {prettifyExpression(expression) || '\u00A0'}
      </div>

      <div
        className={cn(
          'min-h-[2.75rem] sm:min-h-[3.25rem] font-mono text-3xl sm:text-4xl font-semibold text-right break-all overflow-x-auto no-scrollbar',
          error ? 'text-destructive text-xl sm:text-2xl' : 'text-display-foreground',
        )}
      >
        {error ? error : preview || '\u00A0'}
      </div>
    </div>
  )
}
