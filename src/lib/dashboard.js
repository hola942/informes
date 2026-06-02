import { getActiveSchoolYear, listSchoolYears } from './schoolYears'
import { listGroups } from './groups'
import { listStudents } from './students'
import { listGroupEvaluations } from './evaluations'
import { listTeachers } from './teachers'

export async function getDashboardSummary(academyId, trimester) {
  const [year, allYears, teachers] = await Promise.all([
    getActiveSchoolYear(academyId), listSchoolYears(academyId), listTeachers(academyId),
  ])
  let groups = [], perGroup = [], totalStudents = 0, totalCompleted = 0
  if (year) {
    groups = await listGroups(year.id)
    for (const g of groups) {
      const [students, evs] = await Promise.all([
        listStudents(g.id), listGroupEvaluations(g.id, year.id, trimester),
      ])
      const completed = evs.filter((e) => e.is_complete).length
      perGroup.push({ id: g.id, name: g.name, students: students.length, completed })
      totalStudents += students.length
      totalCompleted += completed
    }
  }
  return {
    year,
    checklist: {
      activeCourse: !!year,
      groups: groups.length > 0,
      students: totalStudents > 0,
      teachers: teachers.length > 0,
    },
    totals: { groups: groups.length, students: totalStudents, completed: totalCompleted },
    perGroup,
  }
}
