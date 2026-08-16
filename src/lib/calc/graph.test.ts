import { describe, it, expect } from 'vitest'
import { compileGraphFunction, sampleFunction, defaultViewport } from './graph'

describe('graph function compilation & sampling', () => {
  it('y = x^2 produces a parabola (symmetric, non-negative)', () => {
    const fn = compileGraphFunction('x^2')
    const points = sampleFunction(fn, defaultViewport(), 100)
    const valid = points.filter((p) => p.y !== null)
    expect(valid.length).toBeGreaterThan(50)
    for (const p of valid) {
      expect(p.y).toBeGreaterThanOrEqual(-0.001)
    }
    // symmetry check
    const at2 = fn.evaluate(2)
    const atMinus2 = fn.evaluate(-2)
    expect(at2).toBeCloseTo(atMinus2 ?? NaN)
    expect(at2).toBeCloseTo(4)
  })

  it('handles y= prefix', () => {
    const fn = compileGraphFunction('y = x^2')
    expect(fn.evaluate(3)).toBeCloseTo(9)
  })

  it('trace: x = 2 for y = x^2 gives y = 4', () => {
    const fn = compileGraphFunction('x^2')
    expect(fn.evaluate(2)).toBe(4)
  })

  it('handles discontinuities (1/x) without crashing', () => {
    const fn = compileGraphFunction('1/x')
    const points = sampleFunction(fn, { xMin: -5, xMax: 5, yMin: -10, yMax: 10 }, 200)
    // Should contain at least one null break near x=0
    expect(points.some((p) => p.y === null)).toBe(true)
    // Should not throw and should still contain valid points elsewhere
    expect(points.some((p) => p.y !== null)).toBe(true)
  })

  it('handles domain errors (sqrt of negative) by returning null', () => {
    const fn = compileGraphFunction('sqrt(x)')
    expect(fn.evaluate(-4)).toBeNull()
    expect(fn.evaluate(4)).toBeCloseTo(2)
  })

  it('rejects invalid/unsafe function expressions', () => {
    expect(() => compileGraphFunction('window.alert(x)')).toThrow()
  })

  it('sin(x) stays bounded between -1 and 1', () => {
    const fn = compileGraphFunction('sin(x)')
    const points = sampleFunction(fn, { xMin: -10, xMax: 10, yMin: -2, yMax: 2 }, 200)
    for (const p of points) {
      if (p.y !== null) {
        expect(p.y).toBeGreaterThanOrEqual(-1.01)
        expect(p.y).toBeLessThanOrEqual(1.01)
      }
    }
  })
})
