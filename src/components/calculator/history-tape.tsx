import { Trash2, History as HistoryIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { HistoryEntry } from '@/lib/calc/types'
import { formatTimestamp, prettifyExpression } from '@/lib/calc/formatter'

interface HistoryTapeProps {
  history: HistoryEntry[]
  onSelect: (entry: HistoryEntry) => void
  onClear: () => void
}

export function HistoryTape({ history, onSelect, onClear }: HistoryTapeProps) {
  return (
    <div className="rounded-xl border border-border bg-card flex flex-col h-full min-h-[220px]">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border">
        <div className="flex items-center gap-1.5 text-sm font-semibold">
          <HistoryIcon className="h-4 w-4" aria-hidden="true" />
          History
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          disabled={history.length === 0}
          aria-label="Clear history"
          className="h-7 px-2 text-xs gap-1"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[300px] sm:max-h-[420px]" role="list" aria-label="Calculation history">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-10 text-center text-muted-foreground text-sm px-4">
            <HistoryIcon className="h-8 w-8 mb-2 opacity-30" aria-hidden="true" />
            No calculations yet
          </div>
        ) : (
          <ul>
            {history.map((entry) => (
              <li key={entry.id} role="listitem">
                <button
                  onClick={() => onSelect(entry)}
                  className="w-full text-left px-3 py-2 border-b border-border/60 hover:bg-accent/60 transition-colors focus-visible:outline-none focus-visible:bg-accent"
                  aria-label={`Recall calculation: ${entry.expression} equals ${entry.result}`}
                >
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-0.5">
                    <span>{formatTimestamp(entry.timestamp)}</span>
                    <span className="uppercase">{entry.mode}</span>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground truncate">
                    {prettifyExpression(entry.expression)}
                  </div>
                  <div className="font-mono text-sm font-semibold">= {entry.result}</div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
