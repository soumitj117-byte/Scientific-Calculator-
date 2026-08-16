import { describe, it, expect } from 'vitest'
import { evaluateExpression } from './evaluate'

const opts = { angleMode: 'DEG' as const, ans: null }

describe('basic arithmetic & precedence', () => {
  it('respects operator precedence: 2 + 2 * 2 = 6', () => {
    const r = evaluateExpression('2 + 2 * 2', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(6)
  })

  it('(2 + 3) * 4 = 20', () => {
    const r = evaluateExpression('(2 + 3) * 4', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(20)
  })

  it('2^10 = 1024', () => {
    const r = evaluateExpression('2^10', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(1024)
  })

  it('10 % 3 = 1', () => {
    const r = evaluateExpression('10 % 3', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(1)
  })

  it('handles negative numbers', () => {
    const r = evaluateExpression('-5 + 3', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(-2)
  })

  it('handles decimals', () => {
    const r = evaluateExpression('1.5 + 2.25', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(3.75)
  })
})

describe('trigonometry', () => {
  it('sin(90) in DEG = 1', () => {
    const r = evaluateExpression('sin(90)', { angleMode: 'DEG', ans: null })
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(1)
  })

  it('sin(pi/2) in RAD = 1', () => {
    const r = evaluateExpression('sin(pi/2)', { angleMode: 'RAD', ans: null })
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(1)
  })

  it('sin(100) in GRAD = 1 (100 grad = 90 deg)', () => {
    const r = evaluateExpression('sin(100)', { angleMode: 'GRAD', ans: null })
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(1)
  })

  it('cos(60) in DEG = 0.5', () => {
    const r = evaluateExpression('cos(60)', { angleMode: 'DEG', ans: null })
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(0.5)
  })

  it('inverse trig round-trips', () => {
    const r = evaluateExpression('asin(1)', { angleMode: 'DEG', ans: null })
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(90)
  })

  it('hyperbolic functions work', () => {
    const r = evaluateExpression('sinh(0)', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(0)
  })
})

describe('logarithms', () => {
  it('ln(e) = 1', () => {
    const r = evaluateExpression('ln(e)', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(1)
  })

  it('log10(100) = 2', () => {
    const r = evaluateExpression('log10(100)', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(2)
  })

  it('log2(8) = 3', () => {
    const r = evaluateExpression('log2(8)', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(3)
  })
})

describe('powers and roots', () => {
  it('sqrt(16) = 4', () => {
    const r = evaluateExpression('sqrt(16)', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(4)
  })

  it('cbrt(27) = 3', () => {
    const r = evaluateExpression('cbrt(27)', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(3)
  })

  it('e^2 works', () => {
    const r = evaluateExpression('exp(2)', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(Math.E ** 2)
  })

  it('superscript ² is normalized: 5² = 25', () => {
    const r = evaluateExpression('5²', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(25)
  })

  it('reciprocal 1/5 = 0.2', () => {
    const r = evaluateExpression('1/5', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(0.2)
  })
})

describe('factorial / combinatorics', () => {
  it('5! = 120', () => {
    const r = evaluateExpression('5!', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(120)
  })

  it('5C2 = 10', () => {
    const r = evaluateExpression('5C2', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(10)
  })

  it('5P2 = 20', () => {
    const r = evaluateExpression('5P2', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(20)
  })

  it('rejects factorial of a negative number', () => {
    const r = evaluateExpression('factorial(-3)', opts)
    expect(r.ok).toBe(false)
  })
})

describe('percentage', () => {
  it('200 * 10% = 20', () => {
    const r = evaluateExpression('200 * 10%', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(20)
  })

  it('50% = 0.5', () => {
    const r = evaluateExpression('50%', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(0.5)
  })
})

describe('error handling', () => {
  it('10 / 0 → division by zero error', () => {
    const r = evaluateExpression('10 / 0', opts)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toMatch(/division by zero/i)
  })

  it('invalid expression → error, does not throw', () => {
    const r = evaluateExpression('2 + + + *', opts)
    expect(r.ok).toBe(false)
  })

  it('rejects disallowed identifiers (sandbox escape attempt)', () => {
    const r = evaluateExpression('window.alert(1)', opts)
    expect(r.ok).toBe(false)
  })

  it('rejects unknown function names', () => {
    const r = evaluateExpression('hack(1,2,3)', opts)
    expect(r.ok).toBe(false)
  })

  it('handles empty input gracefully', () => {
    const r = evaluateExpression('', opts)
    expect(r.ok).toBe(false)
  })

  it('handles unbalanced parentheses', () => {
    const r = evaluateExpression('(2 + 3', opts)
    expect(r.ok).toBe(false)
  })
})

describe('Ans', () => {
  it('uses ans value from previous calculation', () => {
    const r = evaluateExpression('ans + 50', { angleMode: 'DEG', ans: 100 })
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe(150)
  })
})

describe('constants', () => {
  it('pi is available', () => {
    const r = evaluateExpression('pi', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(Math.PI)
  })

  it('e is available', () => {
    const r = evaluateExpression('e', opts)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBeCloseTo(Math.E)
  })
})
