// Curso académico: T1 sep-dic, T2 ene-mar, T3 abr-ago (verano cae en 3).
export function currentTrimester(date = new Date()) {
  const m = date.getMonth() + 1 // 1-12
  if (m >= 9) return 1
  if (m <= 3) return 2
  return 3
}
