import { useMemo, useState, useCallback } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { Plus, Trash2, ZoomIn, ZoomOut, RotateCcw, Eye, EyeOff, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { GraphFunction, GraphViewport } from '@/lib/calc/types'
import { compileGraphFunction, sampleFunction } from '@/lib/calc/graph'
import { ExpressionError } from '@/lib/calc/parser'
import { cn } from '@/lib/utils'

interface GraphPanelProps {
  functions: GraphFunction[]
  viewport: GraphViewport
  onAddFunction: () => void
  onUpdateFunction: (id: string, expression: string) => void
  onRemoveFunction: (id: string) => void
  onToggleFunction: (id: string) => void
  onZoom: (factor: number) => void
  onPan: (dx: number, dy: number) => void
  onResetView: () => void
  onClearAll: () => void
}

interface ChartRow {
  x: number
  [key: string]: number | null
}

export function GraphPanel({
  functions,
  viewport,
  onAddFunction,
  onUpdateFunction,
  onRemoveFunction,
  onToggleFunction,
  onZoom,
  onPan,
  onResetView,
  onClearAll,
}: GraphPanelProps) {
  const [traceX, setTraceX] = useState('')
  const [fnErrors, setFnErrors] = useState<Record<string, string | null>>({})

  const { chartData, traceResults } = useMemo(() => {
    const compiled: { fn: GraphFunction; evaluator: ReturnType<typeof compileGraphFunction> | null }[] = []
    const errors: Record<string, string | null> = {}

    for (const fn of functions) {
      if (!fn.expression.trim()) {
        compiled.push({ fn, evaluator: null })
        continue
      }
      try {
        const evaluator = compileGraphFunction(fn.expression)
        compiled.push({ fn, evaluator })
        errors[fn.id] = null
      } catch (err) {
        compiled.push({ fn, evaluator: null })
        errors[fn.id] = err instanceof ExpressionError ? err.message : 'Invalid function'
      }
    }

    const samples = 300
    const step = (viewport.xMax - viewport.xMin) / samples
    const rows: ChartRow[] = []
    for (let i = 0; i <= samples; i++) {
      const x = viewport.xMin + i * step
      const row: ChartRow = { x: Number(x.toFixed(6)) }
      for (const { fn, evaluator } of compiled) {
        if (!evaluator || !fn.visible) {
          row[fn.id] = null
          continue
        }
        const y = evaluator.evaluate(x)
        row[fn.id] = y === null ? null : Number(y.toFixed(6))
      }
      rows.push(row)
    }

    let traceResultsLocal: { id: string; label: string; y: number | null; color: string }[] = []
    const parsedTraceX = Number(traceX)
    if (traceX.trim() !== '' && !Number.isNaN(parsedTraceX)) {
      traceResultsLocal = compiled
        .filter((c) => c.evaluator && c.fn.visible)
        .map((c) => ({
          id: c.fn.id,
          label: c.fn.expression,
          y: c.evaluator!.evaluate(parsedTraceX),
          color: c.fn.color,
        }))
    }

    setFnErrors((prev) => {
      const changed = functions.some((f) => prev[f.id] !== errors[f.id])
      return changed ? errors : prev
    })

    return { chartData: rows, traceResults: traceResultsLocal }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [functions, viewport, traceX])

  const handleWheelZoom = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault()
      onZoom(e.deltaY > 0 ? 1.15 : 0.87)
    },
    [onZoom],
  )

  return (
    <div className="space-y-3">
      {/* Function list */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Functions
          </p>
          <Button variant="ghost" size="sm" onClick={onAddFunction} className="h-6 px-2 text-xs gap-1">
            <Plus className="h-3.5 w-3.5" /> Add
          </Button>
        </div>
        {functions.map((fn, idx) => (
          <div key={fn.id} className="flex items-center gap-1.5">
            <span
              className="h-3 w-3 rounded-full shrink-0"
              style={{ backgroundColor: fn.color }}
              aria-hidden="true"
            />
            <label className="sr-only" htmlFor={`fn-${fn.id}`}>
              Function {idx + 1} expression
            </label>
            <span className="text-xs text-muted-foreground shrink-0">f{idx + 1}(x) =</span>
            <input
              id={`fn-${fn.id}`}
              type="text"
              value={fn.expression}
              onChange={(e) => onUpdateFunction(fn.id, e.target.value)}
              placeholder="e.g. x^2"
              className={cn(
                'flex-1 min-w-0 rounded-md border border-input bg-background px-2 py-1.5 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                fnErrors[fn.id] && 'border-destructive',
              )}
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              onClick={() => onToggleFunction(fn.id)}
              aria-label={fn.visible ? `Hide function ${idx + 1}` : `Show function ${idx + 1}`}
            >
              {fn.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              onClick={() => onRemoveFunction(fn.id)}
              aria-label={`Remove function ${idx + 1}`}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
        {functions.some((f) => fnErrors[f.id]) && (
          <div className="text-xs text-destructive space-y-0.5">
            {functions
              .filter((f) => fnErrors[f.id])
              .map((f) => (
                <div key={f.id}>
                  f({f.expression || '…'}): {fnErrors[f.id]}
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Graph controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Button variant="keyFn" size="sm" onClick={() => onZoom(0.8)} aria-label="Zoom in" className="gap-1">
          <ZoomIn className="h-3.5 w-3.5" /> In
        </Button>
        <Button variant="keyFn" size="sm" onClick={() => onZoom(1.25)} aria-label="Zoom out" className="gap-1">
          <ZoomOut className="h-3.5 w-3.5" /> Out
        </Button>
        <Button variant="keyFn" size="sm" onClick={onResetView} aria-label="Reset view" className="gap-1">
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearAll}
          aria-label="Clear all functions"
          className="gap-1 text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <Button variant="keyFn" size="sm" onClick={() => onPan(-(viewport.xMax - viewport.xMin) * 0.2, 0)}>
          ← Pan
        </Button>
        <Button variant="keyFn" size="sm" onClick={() => onPan((viewport.xMax - viewport.xMin) * 0.2, 0)}>
          Pan →
        </Button>
      </div>

      {/* Chart */}
      <div
        className="rounded-xl border border-border bg-card p-2 h-64 sm:h-80"
        onWheel={handleWheelZoom}
        role="img"
        aria-label="Function graph"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis
              dataKey="x"
              type="number"
              domain={[viewport.xMin, viewport.xMax]}
              tick={{ fontSize: 10 }}
              allowDataOverflow
            />
            <YAxis
              type="number"
              domain={[viewport.yMin, viewport.yMax]}
              tick={{ fontSize: 10 }}
              allowDataOverflow
            />
            <ReferenceLine x={0} stroke="currentColor" strokeOpacity={0.4} />
            <ReferenceLine y={0} stroke="currentColor" strokeOpacity={0.4} />
            <Tooltip
              formatter={(value: number) => (value === null ? 'undefined' : value.toFixed(4))}
              labelFormatter={(label: number) => `x = ${label}`}
              contentStyle={{ fontSize: 12 }}
            />
            {functions
              .filter((f) => f.visible)
              .map((fn) => (
                <Line
                  key={fn.id}
                  type="monotone"
                  dataKey={fn.id}
                  stroke={fn.color}
                  dot={false}
                  strokeWidth={2}
                  isAnimationActive={false}
                  connectNulls={false}
                />
              ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Trace */}
      <div className="rounded-xl border border-border bg-card p-3 space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Trace</p>
        <div className="flex items-center gap-2">
          <label htmlFor="trace-x" className="text-sm shrink-0">
            x =
          </label>
          <input
            id="trace-x"
            type="number"
            value={traceX}
            onChange={(e) => setTraceX(e.target.value)}
            placeholder="Enter x value"
            className="flex-1 rounded-md border border-input bg-background px-2 py-1.5 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        {traceResults.length > 0 && (
          <div className="space-y-1 font-mono text-sm">
            {traceResults.map((t) => (
              <div key={t.id} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
                <span className="text-muted-foreground truncate">{t.label}:</span>
                <span className="font-semibold">{t.y === null ? 'undefined' : t.y.toFixed(4)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
