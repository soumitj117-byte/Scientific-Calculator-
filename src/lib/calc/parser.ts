// Converts user-facing calculator syntax (², √, ×, nPr, %, etc.) into
// mathjs-compatible expression text, and validates the token stream before
// anything is handed to the evaluator. This is the "controlled evaluation
// layer" required by the spec: nothing here ever calls eval() or exposes
// arbitrary JavaScript execution.

import { ALLOWED_FUNCTIONS, ALLOWED_IDENTIFIERS } from './constants'

const DISALLOWED_PATTERN =
  /\b(import|require|process|window|document|global|globalThis|eval|Function|fetch|XMLHttpRequest|constructor|__proto__|prototype)\b/i

export class ExpressionError extends Error {}

/**
 * Replace calculator-friendly notation with mathjs syntax.
 * Order matters: superscripts and roots must be handled before general
 * cleanup, and nPr/nCr must be handled before bare identifier validation.
 */
export function normalizeExpression(raw: string): string {
  let expr = raw

  // Superscript powers
  expr = expr.replace(/²/g, '^2')
  expr = expr.replace(/³/g, '^3')

  // Roots
  expr = expr.replace(/√\(/g, 'sqrt(')
  expr = expr.replace(/√(\d+(\.\d+)?)/g, 'sqrt($1)')
  expr = expr.replace(/∛\(/g, 'cbrt(')
  expr = expr.replace(/∛(\d+(\.\d+)?)/g, 'cbrt($1)')

  // Multiplication / division glyphs
  expr = expr.replace(/×/g, '*')
  expr = expr.replace(/÷/g, '/')
  expr = expr.replace(/−/g, '-')

  // nPr / nCr combinatorics, e.g. "5P2" -> "permutations(5,2)", "5C2" -> "combinations(5,2)"
  expr = expr.replace(/(\d+(?:\.\d+)?)\s*P\s*(\d+(?:\.\d+)?)/gi, 'permutations($1,$2)')
  expr = expr.replace(/(\d+(?:\.\d+)?)\s*C\s*(\d+(?:\.\d+)?)/gi, 'combinations($1,$2)')

  // Factorial: n! -> factorial(n). Handle simple trailing-number and
  // trailing-parenthesis cases; nested factorials are handled iteratively.
  let prevExpr = ''
  while (prevExpr !== expr) {
    prevExpr = expr
    expr = expr.replace(/(\d+(?:\.\d+)?)!/g, 'factorial($1)')
    expr = expr.replace(/(\))!/g, 'factorial$1') // e.g. (3+2)! -> factorial(3+2)
  }

  // Percentage: turn "N%" into "(N/100)" so "200 * 10%" -> "200 * (10/100)"
  expr = expr.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)')

  // ln / log10 / log2 map directly to mathjs-safe names used in evaluate.ts's scope
  // (kept as-is; evaluate.ts defines these as custom scope functions)

  return expr
}

/**
 * Reject expressions containing disallowed identifiers/keywords before
 * they reach the evaluator. This defends against attempts to reach into
 * the JS environment via mathjs's expression parser.
 */
export function validateExpression(expr: string): void {
  if (!expr || !expr.trim()) {
    throw new ExpressionError('Empty expression')
  }

  if (DISALLOWED_PATTERN.test(expr)) {
    throw new ExpressionError('Invalid expression')
  }

  // Only allow: numbers, operators, parentheses, commas, whitespace,
  // known function names, and known constant/identifier names.
  const identifierPattern = /[a-zA-Z_]\w*/g
  const matches = expr.match(identifierPattern) ?? []
  for (const token of matches) {
    const isFn = ALLOWED_FUNCTIONS.has(token)
    const isConst = ALLOWED_IDENTIFIERS.has(token.toLowerCase())
    if (!isFn && !isConst) {
      throw new ExpressionError(`Unknown symbol: ${token}`)
    }
  }

  // Reject characters outside of a strict whitelist.
  const safeCharPattern = /^[0-9a-zA-Z_+\-*/^%.,()!\s]*$/
  if (!safeCharPattern.test(expr)) {
    throw new ExpressionError('Invalid expression')
  }

  // Balanced parentheses check
  let depth = 0
  for (const ch of expr) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (depth < 0) throw new ExpressionError('Unbalanced parentheses')
  }
  if (depth !== 0) throw new ExpressionError('Unbalanced parentheses')
}

export function prepareExpression(raw: string): string {
  const normalized = normalizeExpression(raw)
  validateExpression(normalized)
  return normalized
}
