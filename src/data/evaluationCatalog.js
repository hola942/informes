// Catálogo de criterios comunes. Crece con el tiempo. El grupo guarda en
// evaluation_fields una COPIA de los criterios activados (+ los custom).
export const EVALUATION_CATALOG = [
  { key: 'effort', label: 'Esfuerzo en clase', type: 'select', options: ['A', 'B', 'C'] },
  { key: 'behavior', label: 'Comportamiento', type: 'select', options: ['Excelente', 'Bien', 'A mejorar'] },
  { key: 'participation', label: 'Participación', type: 'select', options: ['Alta', 'Media', 'Baja'] },
  { key: 'material_care', label: 'Cuidado del material', type: 'select', options: ['Sí', 'A veces', 'No'] },
  { key: 'homework', label: 'Deberes / tareas', type: 'select', options: ['Siempre', 'A veces', 'Casi nunca'] },
  { key: 'absences', label: 'Asistencia (faltas)', type: 'number' },
  { key: 'progress', label: 'Indicador de progreso', type: 'select', options: ['PN', 'PA', 'PD'] },
  { key: 'speaking', label: 'Speaking', type: 'select', options: ['A', 'B', 'C'] },
  { key: 'listening', label: 'Listening', type: 'select', options: ['A', 'B', 'C'] },
  { key: 'reading', label: 'Reading', type: 'select', options: ['A', 'B', 'C'] },
  { key: 'writing', label: 'Writing', type: 'select', options: ['A', 'B', 'C'] },
  { key: 'oral_grade', label: 'Nota oral', type: 'number', min: 0, max: 10, isExamGrade: true },
  { key: 'written_grade', label: 'Nota escrita', type: 'number', min: 0, max: 10, isExamGrade: true },
  { key: 'average_grade', label: 'Nota media', type: 'number', min: 0, max: 10, isExamGrade: true },
]
