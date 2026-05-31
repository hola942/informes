import { describe, it, expect } from 'vitest'
import { currentAcademicYear, nextAcademicYear } from '../src/lib/academicYear.js'

describe('currentAcademicYear', () => {
  it('antes de septiembre -> curso que empezó el año anterior', () => {
    expect(currentAcademicYear(new Date('2026-05-31'))).toBe('2025-2026')
  })
  it('en septiembre o después -> curso nuevo', () => {
    expect(currentAcademicYear(new Date('2026-09-01'))).toBe('2026-2027')
  })
})

describe('nextAcademicYear', () => {
  it('incrementa ambos años', () => {
    expect(nextAcademicYear('2025-2026')).toBe('2026-2027')
  })
  it('nombre no parseable -> string del curso actual', () => {
    expect(typeof nextAcademicYear('curso raro')).toBe('string')
  })
})
