import { describe, it, expect } from 'vitest'
import { currentTrimester } from '../src/lib/trimester.js'

describe('currentTrimester', () => {
  it('sep-dic -> 1', () => {
    expect(currentTrimester(new Date('2025-09-15'))).toBe(1)
    expect(currentTrimester(new Date('2025-12-31'))).toBe(1)
  })
  it('ene-mar -> 2', () => {
    expect(currentTrimester(new Date('2026-01-10'))).toBe(2)
    expect(currentTrimester(new Date('2026-03-31'))).toBe(2)
  })
  it('abr-ago -> 3', () => {
    expect(currentTrimester(new Date('2026-04-01'))).toBe(3)
    expect(currentTrimester(new Date('2026-06-30'))).toBe(3)
  })
})
