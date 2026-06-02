import { useEffect, useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getActiveSchoolYear } from '../lib/schoolYears'
import { getGroup } from '../lib/groups'
import { getStudent } from '../lib/students'
import { getEvaluation, upsertEvaluation } from '../lib/evaluations'
import { currentTrimester } from '../lib/trimester'
import { useToast } from '../context/ToastContext'

export default function EvaluacionAlumnoPage() {
  const { groupId, studentId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { claims } = useAuth()
  const toast = useToast()
  const trimester = Number(params.get('t')) || currentTrimester()

  const [group, setGroup] = useState(null)
  const [student, setStudent] = useState(null)
  const [year, setYear] = useState(null)
  const [fieldValues, setFieldValues] = useState({})
  const [comments, setComments] = useState('')
  const [isComplete, setIsComplete] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    (async () => {
      if (!claims?.academyId) return
      setGroup(await getGroup(groupId))
      setStudent(await getStudent(studentId))
      const y = await getActiveSchoolYear(claims.academyId)
      setYear(y)
      if (y) {
        const ev = await getEvaluation(studentId, y.id, trimester)
        if (ev) {
          setFieldValues(ev.field_values || {})
          setComments(ev.teacher_comments || '')
          setIsComplete(ev.is_complete)
        }
      }
    })()
  }, [groupId, studentId, claims?.academyId, trimester])

  async function onSave(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await upsertEvaluation({
        student_id: studentId, group_id: groupId, school_year_id: year.id, trimester,
        teacher_comments: comments, field_values: fieldValues, is_complete: isComplete,
      })
      toast.success('Evaluación guardada')
      navigate(`/grupos/${groupId}/evaluar`)
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar la evaluación')
    } finally {
      setBusy(false)
    }
  }

  if (!group || !student || !year) return <div className="p-8 text-[var(--color-muted)]">Cargando…</div>

  const fields = group.evaluation_fields || []

  return (
    <div className="p-8">
      <button onClick={() => navigate(`/grupos/${groupId}/evaluar`)} className="btn-ghost mb-4 cursor-pointer">← Volver</button>
      <h1 className="mb-1 text-2xl font-bold">{`${student.first_name} ${student.last_name || ''}`.trim()}</h1>
      <p className="mb-6 text-sm text-[var(--color-muted)]">{group.name} · Trimestre {trimester}</p>

      <form onSubmit={onSave} className="card max-w-2xl space-y-5 p-6">
        {fields.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            {fields.map((f) => (
              <label key={f.key} className="block">
                <span className="field-label">{f.label}</span>
                {f.type === 'number' ? (
                  <input type="number" className="input" min={f.min} max={f.max}
                    value={fieldValues[f.key] ?? ''}
                    onChange={(e) => setFieldValues((v) => ({ ...v, [f.key]: e.target.value === '' ? null : Number(e.target.value) }))} />
                ) : (
                  <select className="input" value={fieldValues[f.key] ?? ''}
                    onChange={(e) => setFieldValues((v) => ({ ...v, [f.key]: e.target.value || null }))}>
                    <option value="">—</option>
                    {(f.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                )}
              </label>
            ))}
          </div>
        )}

        <label className="block">
          <span className="field-label">Comentarios (lo que la IA usará para redactar el informe)</span>
          <textarea className="input min-h-40" value={comments} onChange={(e) => setComments(e.target.value)}
            placeholder="Observaciones del trimestre: actitud, participación, progreso, lo trabajado…" />
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={isComplete} onChange={(e) => setIsComplete(e.target.checked)} />
          Marcar como completada
        </label>

        <button className="btn-primary" type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Guardar'}</button>
      </form>
    </div>
  )
}
