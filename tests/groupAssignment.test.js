import { describe, it, expect } from 'vitest'
import { computeAssignmentChanges } from '../src/lib/groupAssignment.js'

describe('computeAssignmentChanges', () => {
  it('asigna los nuevos y limpia los quitados', () => {
    const r = computeAssignmentChanges(['g1', 'g2'], ['g2', 'g3'])
    expect(r.toAssign).toEqual(['g3'])
    expect(r.toClear).toEqual(['g1'])
  })
  it('sin cambios -> listas vacías', () => {
    const r = computeAssignmentChanges(['g1'], ['g1'])
    expect(r.toAssign).toEqual([])
    expect(r.toClear).toEqual([])
  })
  it('desde cero', () => {
    const r = computeAssignmentChanges([], ['g1', 'g2'])
    expect(r.toAssign).toEqual(['g1', 'g2'])
    expect(r.toClear).toEqual([])
  })
})
