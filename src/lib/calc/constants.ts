// Mathematical constants exposed to the calculator's controlled evaluation
// scope. Only these symbols are ever injected — nothing from the global
// environment (window, document, process, fetch, etc.) is reachable.

export const PHI = (1 + Math.sqrt(5)) / 2

export const CALC_CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  phi: PHI,
  tau: Math.PI * 2,
}

// Symbols allowed to appear as bare identifiers in an expression, used by
// the pre-validation step in parser.ts. Anything not in this list (plus
// function names) is rejected before it ever reaches mathjs.
export const ALLOWED_IDENTIFIERS = new Set([
  'pi',
  'e',
  'phi',
  'tau',
  'ans',
  'x', // graphing variable
])

export const ALLOWED_FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'sinh',
  'cosh',
  'tanh',
  'asinh',
  'acosh',
  'atanh',
  'ln',
  'log10',
  'log2',
  'log',
  'sqrt',
  'cbrt',
  'nthRoot',
  'exp',
  'abs',
  'factorial',
  'gamma',
  'permutations',
  'combinations',
  'round',
  'floor',
  'ceil',
  'sign',
])
