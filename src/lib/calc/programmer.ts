// Programmer-mode arithmetic. Uses BigInt throughout so that 64-bit
// operations are exact (JS `number` loses precision above 2^53).

import type { IntWidth, NumberBase } from './types'

export function widthMask(width: IntWidth): bigint {
  return (1n << BigInt(width)) - 1n
}

/** Wrap a (possibly negative or overflowing) BigInt into the given unsigned width. */
export function wrapToWidth(value: bigint, width: IntWidth): bigint {
  const mask = widthMask(width)
  let v = value & mask
  if (v < 0n) v += mask + 1n
  return v
}

/** Interpret the unsigned bit pattern as a signed two's-complement value. */
export function toSigned(unsigned: bigint, width: IntWidth): bigint {
  const mask = widthMask(width)
  const signBit = 1n << BigInt(width - 1)
  const v = unsigned & mask
  return v & signBit ? v - (mask + 1n) : v
}

export class ProgrammerError extends Error {}

/** Parse a string in a given base (with optional 0b/0o/0x prefix) to BigInt. */
export function parseInBase(input: string, base: NumberBase): bigint {
  let str = input.trim()
  if (!str) return 0n

  let negative = false
  if (str.startsWith('-')) {
    negative = true
    str = str.slice(1)
  }

  str = str.replace(/^0b/i, '').replace(/^0o/i, '').replace(/^0x/i, '')

  const validators: Record<NumberBase, RegExp> = {
    2: /^[01]*$/,
    8: /^[0-7]*$/,
    10: /^[0-9]*$/,
    16: /^[0-9a-fA-F]*$/,
  }

  if (!str || !validators[base].test(str)) {
    throw new ProgrammerError(`Invalid digit for base ${base}`)
  }

  let result = 0n
  const bigBase = BigInt(base)
  for (const ch of str.toLowerCase()) {
    const digit = '0123456789abcdef'.indexOf(ch)
    result = result * bigBase + BigInt(digit)
  }

  return negative ? -result : result
}

export function formatInBase(value: bigint, base: NumberBase, width: IntWidth): string {
  const unsigned = wrapToWidth(value, width)
  if (base === 10) {
    return toSigned(unsigned, width).toString()
  }
  const prefix = { 2: '', 8: '', 16: '' }[base as 2 | 8 | 16] ?? ''
  return prefix + unsigned.toString(base).toUpperCase()
}

export interface BaseRepresentations {
  binary: string
  octal: string
  decimal: string
  hexadecimal: string
  signed: string
  unsigned: string
}

export function getAllBaseRepresentations(value: bigint, width: IntWidth): BaseRepresentations {
  const unsigned = wrapToWidth(value, width)
  const signed = toSigned(unsigned, width)
  return {
    binary: unsigned.toString(2).padStart(0, '0'),
    octal: unsigned.toString(8),
    decimal: unsigned.toString(10),
    hexadecimal: unsigned.toString(16).toUpperCase(),
    signed: signed.toString(10),
    unsigned: unsigned.toString(10),
  }
}

export type BitwiseOp = 'AND' | 'OR' | 'XOR' | 'NOT' | 'LSH' | 'RSH'

export function bitwiseOperate(
  op: BitwiseOp,
  a: bigint,
  width: IntWidth,
  b?: bigint,
): bigint {
  const ua = wrapToWidth(a, width)
  switch (op) {
    case 'AND':
      return wrapToWidth(ua & wrapToWidth(b ?? 0n, width), width)
    case 'OR':
      return wrapToWidth(ua | wrapToWidth(b ?? 0n, width), width)
    case 'XOR':
      return wrapToWidth(ua ^ wrapToWidth(b ?? 0n, width), width)
    case 'NOT':
      return wrapToWidth(~ua, width)
    case 'LSH':
      return wrapToWidth(ua << (b ?? 0n), width)
    case 'RSH':
      return wrapToWidth(ua >> (b ?? 0n), width)
    default:
      throw new ProgrammerError('Unknown bitwise operation')
  }
}
