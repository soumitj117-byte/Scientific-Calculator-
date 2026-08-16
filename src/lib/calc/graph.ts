// Generates safe sample points for graphing an expression in terms of `x`.
// Reuses the same validated/sandboxed evaluation path as the scientific
// calculator (via mathjs `compile`), so no arbitrary code execution occurs.

import { create, all } from 'mathjs'
import { prepareExpression, ExpressionError } from './parser'
import { CALC_CONSTANTS } from './constants'
import type { GraphPoint, GraphViewport } from './types'

const math = create(all, {})

const MAX_SAMPLES = 600

function buildGraphScope(): Record<string, unknown> {
  return {
    ...CALC_CONSTANTS,
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh,
    asinh: Math.asinh,
    acosh: Math.acosh,
    atanh: Math.atanh,
    ln: Math.log,
    log10: Math.log10,
    log2: Math.log2,
    log: (v: number, base?: number) => (base ? Math.log(v) / Math.log(base) : Math.log(v)),
    sqrt: (v: number) => (v < 0 ? NaN : Math.sqrt(v)),
    cbrt: Math.cbrt,
    nthRoot: (v: number, n: number) => {
      if (v < 0 && n % 2 === 0) return NaN
      const sign = v < 0 ? -1 : 1
      return sign * Math.pow(Math.abs(v), 1 / n)
    },
    exp: Math.exp,
    abs: Math.abs,
    factorial: (v: number) => (v < 0 || !Number.isInteger(v) ? NaN : math.factorial(v)),
    round: Math.round,
    floor: Math.floor,
    ceil: Math.ceil,
    sign: Math.sign,
  }
}

export interface CompiledGraphFn {
  evaluate: (x: number) => number | null
}

/** Validate & compile an expression of `x` into a fast, safe evaluator. */
export function compileGraphFunction(rawExpression: string): CompiledGraphFn {
  // Strip a leading "y=" / "f(x)=" style prefix if present.
  const cleaned = rawExpression.replace(/^\s*(y|f\(x\))\s*=\s*/i, '')
  const prepared = prepareExpression(cleaned)
  const scope = buildGraphScope()

  let node
  try {
    node = math.compile(prepared)
  } catch {
    throw new ExpressionError('Invalid function')
  }

  return {
    evaluate: (x: number): number | null => {
      try {
        const result = node.evaluate({ ...scope, x })
        const value = typeof result === 'number' ? result : Number(result)
        if (Number.isNaN(value) || !Number.isFinite(value)) return null
        return value
      } catch {
        return null
      }
    },
  }
}

/**
 * Sample a compiled function across the viewport's x range, breaking the
 * line (null) at discontinuities, domain errors, or large jumps that
 * indicate an asymptote.
 */
export function sampleFunction(
  fn: CompiledGraphFn,
  viewport: GraphViewport,
  samples: number = MAX_SAMPLES,
): GraphPoint[] {
  const { xMin, xMax, yMin, yMax } = viewport
  const points: GraphPoint[] = []
  const step = (xMax - xMin) / samples
  const yRange = yMax - yMin

  let prevY: number | null = null

  for (let i = 0; i <= samples; i++) {
    const x = xMin + i * step
    const y = fn.evaluate(x)

    if (y === null) {
      points.push({ x, y: null })
      prevY = null
      continue
    }

    // Detect asymptote-like jumps: if the value swings by more than 4x the
    // visible y-range between adjacent samples, treat it as a break rather
    // than drawing a vertical line across the whole chart.
    if (prevY !== null && Math.abs(y - prevY) > yRange * 4 && yRange > 0) {
      points.push({ x, y: null })
      prevY = null
      continue
    }

    // Clip extreme values so a single spike doesn't blow out the chart,
    // but still mark it visually by capping rather than dropping.
    const capped = Math.max(Math.min(y, yMax * 1e6 || 1e9), yMin * 1e6 || -1e9)

    points.push({ x, y: capped })
    prevY = y
  }

  return points
}

export function defaultViewport(): GraphViewport {
  return { xMin: -10, xMax: 10, yMin: -10, yMax: 10 }
}

export function zoomViewport(viewport: GraphViewport, factor: number): GraphViewport {
  const xCenter = (viewport.xMin + viewport.xMax) / 2
  const yCenter = (viewport.yMin + viewport.yMax) / 2
  const xHalf = ((viewport.xMax - viewport.xMin) / 2) * factor
  const yHalf = ((viewport.yMax - viewport.yMin) / 2) * factor
  return {
    xMin: xCenter - xHalf,
    xMax: xCenter + xHalf,
    yMin: yCenter - yHalf,
    yMax: yCenter + yHalf,
  }
}

export function panViewport(viewport: GraphViewport, dx: number, dy: number): GraphViewport {
  return {
    xMin: viewport.xMin + dx,
    xMax: viewport.xMax + dx,
    yMin: viewport.yMin + dy,
    yMax: viewport.yMax + dy,
  }
}
