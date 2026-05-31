// Dado los grupos que el profe tiene ahora y los seleccionados, calcula qué cambiar.
export function computeAssignmentChanges(currentGroupIds, selectedGroupIds) {
  const cur = new Set(currentGroupIds)
  const sel = new Set(selectedGroupIds)
  return {
    toAssign: selectedGroupIds.filter((id) => !cur.has(id)),
    toClear: currentGroupIds.filter((id) => !sel.has(id)),
  }
}
