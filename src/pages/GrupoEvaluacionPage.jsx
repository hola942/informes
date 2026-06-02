import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getActiveSchoolYear } from '../lib/schoolYears'
import { getGroup } from '../lib/groups'
import { listStudents } from '../lib/students'
import { listGroupEvaluations } from '../lib/evaluations'
import { getGroupReport, upsertGroupReportComments } from '../lib/groupReports'
import { currentTrimester } from '../lib/trimester'
import { useToast } from '../context/ToastContext'
import DataTable from '../components/ui/DataTable'

export default function GrupoEvaluacionPage() {
  const { groupId } = useParams()
  const navigate = useNavigate()
  const { claims } = useAuth()
  const toast = useToast()
  const [group, setGroup] = useState(null)
  const [year, setYear] = useState(null)
  const [trimester, setTrimester] = useState(currentTrimester())
  const [students, setStudents] = useState([])
  const [evalsByStudent, setEvalsByStudent] = useState({})
  const [groupComments, setGroupComments] = useState('')
  const [savingGroup, setSavingGroup] = useState(false)
  const [savedGroup, setSavedGroup] = useState(false)

  useEffect(() => {
    (async () => {
      if (!claims?.academyId) return
      setGroup(await getGroup(groupId))
      setYear(await getActiveSchoolYear(claims.academyId))
      setStudents(await listStudents(groupId))
    })()
  }, [groupId, claims?.academyId])

  useEffect(() => {
    (async () => {
      if (!year) return
      const evs = await listGroupEvaluations(groupId, year.id, trimester)
      setEvalsByStudent(Object.fromEntries(evs.map((e) => [e.student_id, e])))
      const gr = await getGroupReport(groupId, year.id, trimester)
      setGroupComments(gr?.teacher_comments || ''); setSavedGroup(false)
    })()
  }, [year, trimester, groupId])

  async function saveGroupComments() {
    setSavingGroup(true)
    try {
      await upsertGroupReportComments({ group_id: groupId, school_year_id: year.id, trimester, teacher_comments: groupComments })
      setSavedGroup(true); toast.success('Valoración guardada')
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar la valoración')
    } finally {
      setSavingGroup(false)
    }
  }

  const completed = students.filter((s) => evalsByStudent[s.id]?.is_complete).length
  const pct = students.length ? Math.round((completed / students.length) * 100) : 0

  return (
    <div className="p-8">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4 cursor-pointer">← Volver</button>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Evaluar · {group?.name}</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-[var(--color-muted)]">Trimestre</span>
          <select value={trimester} onChange={(e) => setTrimester(Number(e.target.value))} className="input w-auto">
            <option value={1}>1º</option><option value={2}>2º</option><option value={3}>3º</option>
          </select>
        </div>
      </div>

      <div className="card mb-6 p-5">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-[var(--color-muted)]">Progreso</span>
          <span className="font-semibold">{completed}/{students.length} completadas</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-2)]">
          <div className="h-full rounded-full bg-[var(--color-primary)] transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="card mb-6 p-5">
        <h2 className="mb-1 font-semibold">Valoración general del grupo</h2>
        <p className="mb-3 text-sm text-[var(--color-muted)]">
          Lo trabajado este trimestre, materiales y cómo ha ido el grupo. La IA lo usará para el informe grupal. Opcional.
        </p>
        <textarea className="input min-h-32" value={groupComments}
          onChange={(e) => { setGroupComments(e.target.value); setSavedGroup(false) }}
          placeholder="Contenidos trabajados, valoración general, objetivos para el próximo trimestre…" />
        <div className="mt-3 flex items-center gap-3">
          <button onClick={saveGroupComments} disabled={savingGroup} className="btn-primary disabled:opacity-50">
            {savingGroup ? 'Guardando…' : 'Guardar valoración'}
          </button>
          {savedGroup && <span className="text-sm text-green-600">Guardado ✓</span>}
        </div>
      </div>

      <h2 className="mb-3 font-semibold">Alumnos</h2>
      <DataTable
        columns={[
          { key: 'first_name', label: 'Alumno', render: (r) => `${r.first_name} ${r.last_name || ''}`.trim() },
          { key: 'estado', label: 'Estado', render: (r) => evalsByStudent[r.id]?.is_complete
            ? <span className="chip" style={{ background: 'var(--color-pastel-green)' }}>Completada</span>
            : <span className="chip">Pendiente</span> },
        ]}
        rows={students}
        empty="Este grupo no tiene alumnos todavía."
        actions={(r) => (
          <button onClick={() => navigate(`/grupos/${groupId}/alumno/${r.id}?t=${trimester}`)}
            className="cursor-pointer font-medium text-[var(--color-primary)]">Evaluar</button>
        )}
      />
    </div>
  )
}
