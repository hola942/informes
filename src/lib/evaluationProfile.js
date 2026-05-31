export function deriveProfile(fields) {
  return (fields || []).some((f) => f.isExamGrade) ? 'con_examenes' : 'infantil'
}
