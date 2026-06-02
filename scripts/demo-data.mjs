// Datos de prueba realistas para la Academia A (proyecto dev). Idempotente:
// borra la estructura de A y la reinserta. NO toca academias/admins (los crea el seed).
import { config } from 'dotenv'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env.local') })
import pg from 'pg'

const A = '11111111-1111-1111-1111-111111111111'
const TRIM = 3 // trimestre actual (jun) — el dashboard arranca aquí

const NOMBRES = ['Lucía', 'Martín', 'Sofía', 'Hugo', 'Paula', 'Mateo', 'Valeria', 'Leo', 'Daniela', 'Álvaro', 'Carla', 'Diego', 'Noa', 'Pablo', 'Vega', 'Marco', 'Julia', 'Bruno', 'Emma', 'Nico']
const APELLIDOS = ['García', 'Fernández', 'Martínez', 'López', 'Sánchez', 'Pérez', 'Gómez', 'Ruiz', 'Díaz', 'Moreno', 'Romero', 'Torres', 'Navarro', 'Gil', 'Vázquez']
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1))

// Definiciones de criterios (coinciden con evaluationCatalog.js)
const F = {
  effort: { key: 'effort', label: 'Esfuerzo en clase', type: 'select', options: ['A', 'B', 'C'] },
  behavior: { key: 'behavior', label: 'Comportamiento', type: 'select', options: ['Excelente', 'Bien', 'A mejorar'] },
  participation: { key: 'participation', label: 'Participación', type: 'select', options: ['Alta', 'Media', 'Baja'] },
  homework: { key: 'homework', label: 'Deberes / tareas', type: 'select', options: ['Siempre', 'A veces', 'Casi nunca'] },
  absences: { key: 'absences', label: 'Asistencia (faltas)', type: 'number' },
  progress: { key: 'progress', label: 'Indicador de progreso', type: 'select', options: ['PN', 'PA', 'PD'] },
  reading: { key: 'reading', label: 'Reading', type: 'select', options: ['A', 'B', 'C'] },
  writing: { key: 'writing', label: 'Writing', type: 'select', options: ['A', 'B', 'C'] },
  oral_grade: { key: 'oral_grade', label: 'Nota oral', type: 'number', min: 0, max: 10, isExamGrade: true },
  written_grade: { key: 'written_grade', label: 'Nota escrita', type: 'number', min: 0, max: 10, isExamGrade: true },
  average_grade: { key: 'average_grade', label: 'Nota media', type: 'number', min: 0, max: 10, isExamGrade: true },
}
const valueFor = (f) => {
  if (f.type === 'number') return f.key === 'absences' ? rint(0, 5) : rint(5, 10)
  return pick(f.options)
}
const COMENTARIOS = [
  'Trabaja con ganas y participa en clase; va cogiendo soltura con el vocabulario nuevo.',
  'Ha mejorado la comprensión oral. Le cuesta un poco la expresión escrita, pero progresa.',
  'Muy buena actitud. Conviene reforzar los verbos irregulares en casa.',
  'Participa con confianza y ayuda a sus compañeros. Buen trimestre.',
  'Algo distraído últimamente; con un empujón en los deberes rendiría más.',
]

async function main() {
  const c = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL })
  await c.connect()

  // Limpieza de la estructura de A (mantiene academia + admins)
  await c.query('delete from students where academy_id=$1', [A])
  await c.query('delete from school_years where academy_id=$1', [A]) // cascade: groups, evaluations, group_reports
  await c.query("delete from users where academy_id=$1 and role='teacher'", [A])

  // Profes (filas en users; sin login — para el look. Para entrar como profe, crear uno desde la app)
  const teachers = [
    { id: randomUUID(), name: 'Laura Gómez', email: 'laura.gomez@demo.com' },
    { id: randomUUID(), name: 'Daniel Ruiz', email: 'daniel.ruiz@demo.com' },
    { id: randomUUID(), name: 'Sofía Martín', email: 'sofia.martin@demo.com' },
  ]
  for (const t of teachers) {
    await c.query("insert into users(id,academy_id,email,full_name,role,is_active) values ($1,$2,$3,$4,'teacher',true)",
      [t.id, A, t.email, t.name])
  }

  // Curso activo
  const yId = (await c.query("insert into school_years(academy_id,name,status) values ($1,'2025-2026','active') returning id", [A])).rows[0].id

  // Grupos
  const groups = [
    { name: 'A2 Adultos Martes', level: 'A2', band: 'adultos', teacher: teachers[0].id, fields: [F.oral_grade, F.written_grade, F.average_grade, F.effort, F.absences], ageRange: [22, 55] },
    { name: 'Starters 1', level: 'Starters', band: 'infantil', teacher: teachers[1].id, fields: [F.effort, F.behavior, F.progress, F.absences], ageRange: [6, 8] },
    { name: 'Primaria Avanzado', level: 'Primaria', band: 'primaria', teacher: teachers[2].id, fields: [F.effort, F.participation, F.homework, F.reading, F.writing, F.absences], ageRange: [9, 12] },
    { name: 'B1 Teens Jueves', level: 'B1', band: 'secundaria', teacher: teachers[0].id, fields: [F.oral_grade, F.written_grade, F.effort, F.participation, F.absences], ageRange: [13, 17] },
  ]

  let totalStudents = 0, totalEvals = 0
  for (const g of groups) {
    const gId = (await c.query(
      'insert into groups(academy_id,school_year_id,name,level_label,age_band,teacher_id,evaluation_fields) values ($1,$2,$3,$4,$5,$6,$7) returning id',
      [A, yId, g.name, g.level, g.band, g.teacher, JSON.stringify(g.fields)])).rows[0].id

    const n = rint(8, 12)
    for (let i = 0; i < n; i++) {
      const first = pick(NOMBRES), last = `${pick(APELLIDOS)} ${pick(APELLIDOS)}`
      const sId = (await c.query(
        'insert into students(academy_id,group_id,first_name,last_name,age,parent_email,external_id) values ($1,$2,$3,$4,$5,$6,$7) returning id',
        [A, gId, first, last, rint(g.ageRange[0], g.ageRange[1]), `familia.${first.toLowerCase()}${i}@ejemplo.com`, `EXTA-${gId.slice(0, 4)}-${i}`])).rows[0].id
      totalStudents++
      // ~70% evaluados (completados) en el trimestre actual
      if (Math.random() < 0.7) {
        const fv = {}
        for (const f of g.fields) fv[f.key] = valueFor(f)
        await c.query(
          'insert into evaluations(student_id,group_id,school_year_id,trimester,teacher_comments,field_values,is_complete) values ($1,$2,$3,$4,$5,$6,true)',
          [sId, gId, yId, TRIM, pick(COMENTARIOS), JSON.stringify(fv)])
        totalEvals++
      }
    }

    // Valoración del grupo en 2 de los grupos
    if (g.name === 'A2 Adultos Martes' || g.name === 'Starters 1') {
      await c.query(
        'insert into group_reports(group_id,school_year_id,trimester,teacher_comments) values ($1,$2,$3,$4)',
        [gId, yId, TRIM, 'Este trimestre hemos trabajado las units 4-6: pasado simple, vocabulario de viajes y expresión oral. El grupo ha avanzado bien y participa con ganas.'])
    }
  }

  await c.end()
  console.log(`Demo data OK · ${groups.length} grupos · ${totalStudents} alumnos · ${totalEvals} evaluaciones (trim ${TRIM}) · 3 profes`)
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
