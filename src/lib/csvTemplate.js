export function downloadStudentsTemplate() {
  const csv = 'nombre,apellidos,edad,email_padres,id_externo\nMaría,García,8,padres@ejemplo.com,EXT001\n'
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'alumnos_plantilla.csv'
  a.click()
  URL.revokeObjectURL(url)
}
