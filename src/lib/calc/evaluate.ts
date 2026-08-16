// Safe expression evaluation layer built on mathjs.
//
// Security model:
//  - We never call the global mathjs `evaluate` against raw user text.
//  - We create an isolated mathjs instance via `create(all)` and then strip
//    it down to a minimal function/constant scope (see buildScope).
//  - Expressions are normalized & syntax-validated (parser.ts) BEFORE they
//    reach mathjs, rejecting any identifier that isn't explicitly allowed.
//  - mathjs's own expression parser does not expose `eval`, filesystem, or
//    network primitives, but we still whitelist symbols defensively so a
//    future mathjs version adding new globals can't silently widen scope.

import { create, all } from 'mathjs'
import { prepareExpression, ExpressionError } from './parser'
import { CALC_CONSTANTS } from './constants'
import type { AngleMode, EvalResult } from './types'

const math = create(all, {})

function toRadians(value: number, angleMode: AngleMode): number {
  switch (angleMode) {
    case 'DEG':
      return (value * Math.PI) / 180
    case 'GRAD':
      return (value * Math.PI) / 200
    case 'RAD':
    default:
      return value
  }
}

function fromRadians(value: number, angleMode: AngleMode): number {
  switch (angleMode) {
    case 'DEG':
      return (value * 180) / Math.PI
    case 'GRAD':
      return (value * 200) / Math.PI
    case 'RAD':
    default:
      return value
  }
}

function buildScope(angleMode: AngleMode, ans: number | null): Record<string, unknown> {
  const scope: Record<string, unknown> = {
    ...CALC_CONSTANTS,
    ans: ans ?? 0,

    // Trig — angle-mode aware
    sin: (v: number) => Math.sin(toRadians(v, angleMode)),
    cos: (v: number) => Math.cos(toRadians(v, angleMode)),
    tan: (v: number) => Math.tan(toRadians(v, angleMode)),
    asin: (v: number) => fromRadians(Math.asin(v), angleMode),
    acos: (v: number) => fromRadians(Math.acos(v), angleMode),
    atan: (v: number) => fromRadians(Math.atan(v), angleMode),

    // Hyperbolic — not angle-mode dependent
    sinh: (v: number) => Math.sinh(v),
    cosh: (v: number) => Math.cosh(v),
    tanh: (v: number) => Math.tanh(v),
    asinh: (v: number) => Math.asinh(v),
    acosh: (v: number) => Math.acosh(v),
    atanh: (v: number) => Math.atanh(v),

    // Logarithms
    ln: (v: number) => Math.log(v),
    log10: (v: number) => Math.log10(v),
    log2: (v: number) => Math.log2(v),
    log: (v: number, base?: number) => (base ? Math.log(v) / Math.log(base) : Math.log(v)),

    // Powers / roots
    sqrt: (v: number) => {
      if (v < 0) throw new ExpressionError('Domain error: sqrt of negative number')
      return Math.sqrt(v)
    },
    cbrt: (v: number) => Math.cbrt(v),
    nthRoot: (v: number, n: number) => {
      if (n === 0) throw new ExpressionError('Domain error: 0th root')
      if (v < 0 && n % 2 === 0) throw new ExpressionError('Domain error: even root of negative number')
      const sign = v < 0 ? -1 : 1
      return sign * Math.pow(Math.abs(v), 1 / n)
    },
    exp: (v: number) => Math.exp(v),
    abs: (v: number) => Math.abs(v),

    // Combinatorics
    factorial: (v: number) => {
      if (v < 0 || !Number.isInteger(v)) {
        throw new ExpressionError('Factorial requires a non-negative integer')
      }
      if (v > 170) throw new ExpressionError('Overflow')
      let result = 1
      for (let i = 2; i <= v; i++) result *= i
      return result
    },
    gamma: (v: number) => math.gamma(v) as number,
    permutations: (n: number, r: number) => {
      if (n < 0 || r < 0 || !Number.isInteger(n) || !Number.isInteger(r) || r > n) {
        throw new ExpressionError('Invalid nPr arguments')
      }
      let result = 1
      for (let i = 0; i < r; i++) result *= n - i
      return result
    },
    combinations: (n: number, r: number) => {
      if (n < 0 || r < 0 || !Number.isInteger(n) || !Number.isInteger(r) || r > n) {
        throw new ExpressionError('Invalid nCr arguments')
      }
      let num = 1
      let den = 1
      const k = Math.min(r, n - r)
      for (let i = 0; i < k; i++) {
        num *= n - i
        den *= i + 1
      }
      return num / den
    },

    round: (v: number, d?: number) => Number(v.toFixed(d ?? 0)),
    floor: (v: number) => Math.floor(v),
    ceil: (v: number) => Math.ceil(v),
    sign: (v: number) => Math.sign(v),
  }
  return scope
}

export function formatResult(value: number): string {
  if (Number.isNaN(value)) return 'Undefined'
  if (!Number.isFinite(value)) return value > 0 ? 'Infinity' : '-Infinity'

  if (Number.isInteger(value) && Math.abs(value) < 1e15) {
    return value.toString()
  }

  // Limit to a reasonable number of significant digits, trim trailing zeros
  const fixed = value.toPrecision(12)
  const num = Number(fixed)
  let str = num.toString()

  if (str.includes('e') || Math.abs(num) >= 1e15 || (Math.abs(num) < 1e-9 && num !== 0)) {
    str = num.toExponential(6)
  }

  return str
}

export interface EvaluateOptions {
  angleMode: AngleMode
  ans: number | null
}

export function evaluateExpression(raw: string, options: EvaluateOptions): EvalResult {
  try {
    const prepared = prepareExpression(raw)
    const scope = buildScope(options.angleMode, options.ans)

    // mathjs's evaluate() uses its own sandboxed expression parser — it
    // does not execute arbitrary JS and has no access to scope beyond what
    // we pass in. This is the only place expression text is evaluated.
    const rawValue = math.evaluate(prepared, scope)

    let value: number
    if (typeof rawValue === 'number') {
      value = rawValue
    } else if (rawValue && typeof rawValue === 'object' && 'toNumber' in rawValue) {
      value = (rawValue as { toNumber: () => number }).toNumber()
    } else if (typeof rawValue === 'boolean') {
      value = rawValue ? 1 : 0
    } else {
      return { ok: false, error: 'Invalid expression' }
    }

    if (Number.isNaN(value)) {
      return { ok: false, error: 'Undefined result' }
    }
    if (!Number.isFinite(value)) {
      return { ok: false, error: 'Division by zero' }
    }

    return { ok: true, value, formatted: formatResult(value) }
  } catch (err) {
    if (err instanceof ExpressionError) {
      return { ok: false, error: err.message }
    }
    const message = err instanceof Error ? err.message : 'Invalid expression'
    if (/divide by zero|division by zero/i.test(message)) {
      return { ok: false, error: 'Division by zero' }
    }
    if (/undefined symbol|unexpected|unknown/i.test(message)) {
      return { ok: false, error: 'Invalid expression' }
    }
    return { ok: false, error: 'Invalid expression' }
  }
}
