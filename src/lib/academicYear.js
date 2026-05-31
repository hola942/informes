// El curso académico arranca en septiembre. Antes de septiembre seguimos en el
// curso que empezó el año anterior.
export function currentAcademicYear(date = new Date()) {
  const y = date.getFullYear()
  const m = date.getMonth() + 1 // 1-12
  return m >= 9 ? `${y}-${y + 1}` : `${y - 1}-${y}`
}

// Dado "2025-2026" devuelve "2026-2027". Si el nombre no es parseable, el curso actual.
export function nextAcademicYear(name) {
  const m = /(\d{4})\s*-\s*(\d{4})/.exec(name || '')
  if (!m) return currentAcademicYear()
  return `${Number(m[1]) + 1}-${Number(m[2]) + 1}`
}
