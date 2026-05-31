import { describe, it, expect } from 'vitest'
import { deriveProfile } from '../src/lib/evaluationProfile.js'

describe('deriveProfile', () => {
  it('sin campos -> infantil', () => {
    expect(deriveProfile([])).toBe('infantil')
    expect(deriveProfile(null)).toBe('infantil')
  })
  it('con un campo de nota (isExamGrade) -> con_examenes', () => {
    expect(deriveProfile([{ key: 'effort', isExamGrade: false }, { key: 'oral_grade', isExamGrade: true }]))
      .toBe('con_examenes')
  })
  it('solo campos no-examen -> infantil', () => {
    expect(deriveProfile([{ key: 'effort' }, { key: 'progress' }])).toBe('infantil')
  })
})
