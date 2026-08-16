import { describe, it, expect } from 'vitest'
import {
  parseInBase,
  formatInBase,
  getAllBaseRepresentations,
  bitwiseOperate,
  wrapToWidth,
  toSigned,
} from './programmer'

describe('base parsing & formatting', () => {
  it('decimal 255 -> FF hexadecimal', () => {
    const v = parseInBase('255', 10)
    expect(formatInBase(v, 16, 32)).toBe('FF')
  })

  it('decimal 255 -> 11111111 binary', () => {
    const v = parseInBase('255', 10)
    expect(formatInBase(v, 2, 32)).toBe('11111111')
  })

  it('decimal 255 -> 377 octal', () => {
    const v = parseInBase('255', 10)
    expect(formatInBase(v, 8, 32)).toBe('377')
  })

  it('produces all base representations for decimal 10', () => {
    const v = parseInBase('10', 10)
    const reps = getAllBaseRepresentations(v, 32)
    expect(reps.binary).toBe('1010')
    expect(reps.octal).toBe('12')
    expect(reps.decimal).toBe('10')
    expect(reps.hexadecimal).toBe('A')
  })

  it('parses hex with 0x prefix', () => {
    expect(parseInBase('0xFF', 16)).toBe(255n)
  })

  it('parses binary with 0b prefix', () => {
    expect(parseInBase('0b1010', 2)).toBe(10n)
  })
})

describe('bitwise operations', () => {
  it('1010 AND 1100 = 1000', () => {
    const a = parseInBase('1010', 2)
    const b = parseInBase('1100', 2)
    const result = bitwiseOperate('AND', a, 32, b)
    expect(formatInBase(result, 2, 32)).toBe('1000')
  })

  it('1010 OR 1100 = 1110', () => {
    const a = parseInBase('1010', 2)
    const b = parseInBase('1100', 2)
    const result = bitwiseOperate('OR', a, 32, b)
    expect(formatInBase(result, 2, 32)).toBe('1110')
  })

  it('1010 XOR 1100 = 0110', () => {
    const a = parseInBase('1010', 2)
    const b = parseInBase('1100', 2)
    const result = bitwiseOperate('XOR', a, 32, b)
    expect(result).toBe(0b0110n)
  })

  it('left shift: 1 << 3 = 8', () => {
    const result = bitwiseOperate('LSH', 1n, 8, 3n)
    expect(result).toBe(8n)
  })

  it('right shift: 8 >> 3 = 1', () => {
    const result = bitwiseOperate('RSH', 8n, 8, 3n)
    expect(result).toBe(1n)
  })
})

describe('integer width & overflow', () => {
  it('8-bit: 255 unsigned = -1 signed', () => {
    const v = wrapToWidth(255n, 8)
    expect(toSigned(v, 8)).toBe(-1n)
  })

  it('8-bit overflow wraps: 256 -> 0', () => {
    expect(wrapToWidth(256n, 8)).toBe(0n)
  })

  it('8-bit overflow wraps: -1 -> 255 unsigned', () => {
    expect(wrapToWidth(-1n, 8)).toBe(255n)
  })

  it('16-bit max signed is 32767', () => {
    const v = wrapToWidth(32767n, 16)
    expect(toSigned(v, 16)).toBe(32767n)
  })

  it('16-bit overflow: 32768 -> -32768 signed', () => {
    const v = wrapToWidth(32768n, 16)
    expect(toSigned(v, 16)).toBe(-32768n)
  })
})
