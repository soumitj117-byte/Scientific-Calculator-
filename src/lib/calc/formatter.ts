// Shared display-formatting helpers used across panels.

export function formatTimestamp(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function truncateExpression(expr: string, max = 40): string {
  if (expr.length <= max) return expr
  return expr.slice(0, max - 1) + '…'
}

/** Pretty-print operator glyphs for on-screen expression display. */
export function prettifyExpression(expr: string): string {
  return expr
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/sqrt\(/g, '√(')
    .replace(/cbrt\(/g, '∛(')
}
