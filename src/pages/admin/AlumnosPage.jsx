import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getActiveSchoolYear } from '../../lib/schoolYears'
import { listGroups } from '../../lib/groups'
import { listStudents, createStudent, updateStudent, deleteStudent, existingExternalIds, bulkInsertStudents } from '../../lib/students'
import { parseStudentsCsv } from '../../lib/csv'
import { downloadStudentsTemplate } from '../../lib/csvTemplate'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import EmptyState from '../../components/ui/EmptyState'
import { useToast } from '../../context/ToastContext'

const emptyForm = { first_name: '', last_name: '', age: '', parent_email: '', external_id: '', group_id: '' }

export default function AlumnosPage() {
  const { claims } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [groups, setGroups] = useState([])
  const [groupId, setGroupId] = useState('')
  const [students, setStudents] = useState([])
  const [editing, setEditing] = useState(null) // null = cerrado | {} = nuevo | student = editar
  const [form, setForm] = useState(emptyForm)
  const [importMsg, setImportMsg] = useState(null)

  useEffect(() => {
    (async () => {
      if (!claims?.academyId) return
      const y = await getActiveSchoolYear(claims.academyId)
      const gs = y ? await listGroups(y.id) : []
      setGroups(gs)
      if (gs.length && !groupId) setGroupId(gs[0].id)
    })()
  }, [claims?.academyId])

  async function reloadStudents() {
    if (groupId) setStudents(await listStudents(groupId))
  }
  useEffect(() => { reloadStudents() }, [groupId])

  function openNew() {
    setForm({ ...emptyForm, group_id: groupId })
    setEditing({})
  }
  function openEdit(s) {
    setForm({
      first_name: s.first_name, last_name: s.last_name || '', age: s.age ?? '',
      parent_email: s.parent_email || '', external_id: s.external_id || '', group_id: s.group_id || '',
    })
    setEditing(s)
  }

  async function onSave(e) {
    e.preventDefault()
    const payload = {
      first_name: form.first_name, last_name: form.last_name || null,
      age: form.age ? Number(form.age) : null, parent_email: form.parent_email || null,
      external_id: form.external_id || null, group_id: form.group_id,
    }
    try {
      if (editing.id) {
        await updateStudent(editing.id, payload)
      } else {
        await createStudent({ academy_id: claims.academyId, ...payload })
      }
      setEditing(null); reloadStudents(); toast.success('Alumno guardado')
    } catch (err) {
      toast.error(err.message || 'No se pudo guardar el alumno')
    }
  }

  async function onCsv(e) {
    const file = e.target.files?.[0]; if (!file) return
    setImportMsg('Procesando…')
    try {
      const text = await file.text()
      const { rows, errors } = parseStudentsCsv(text)
      const existing = await existingExternalIds(claims.academyId)
      const toInsert = rows
        .filter((r) => !(r.external_id && existing.has(r.external_id)))
        .map((r) => ({ ...r, academy_id: claims.academyId, group_id: groupId }))
      const skipped = rows.length - toInsert.length
      if (toInsert.length) await bulkInsertStudents(toInsert)
      const summary = `Creados ${toInsert.length} · saltados ${skipped} (ya existían) · ${errors.length} con error`
      setImportMsg(summary); toast.success(summary)
      reloadStudents()
    } catch (err) {
      setImportMsg(null); toast.error(err.message || 'No se pudo importar el CSV')
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Alumnos</h1>
        <div className="flex items-center gap-3">
          <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className="input w-auto">
            {groups.length === 0 && <option value="">(sin grupos)</option>}
            {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <button onClick={downloadStudentsTemplate} className="btn-ghost text-sm">Descargar plantilla</button>
          <label className="cursor-pointer rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm">
            Importar CSV
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={onCsv} disabled={!groupId} />
          </label>
          <button onClick={openNew} disabled={!groupId} className="btn-primary disabled:opacity-50">Nuevo alumno</button>
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyState title="No hay grupos"
          text="Crea un grupo antes de añadir alumnos."
          actionLabel="Crear grupo" onAction={() => navigate('/grupos')} />
      ) : (
        <>
          {importMsg && <p className="mb-4 text-sm text-green-600">{importMsg}</p>}
          <DataTable
            columns={[
              { key: 'first_name', label: 'Nombre' },
              { key: 'last_name', label: 'Apellidos' },
              { key: 'age', label: 'Edad' },
              { key: 'parent_email', label: 'Email padres' },
            ]}
            rows={students}
            empty="No hay alumnos en este grupo."
            actions={(r) => (
              <span className="flex justify-end gap-3">
                <button onClick={() => navigate(`/grupos/${r.group_id}/alumno/${r.id}`)} className="cursor-pointer font-medium text-[var(--color-primary)]">Evaluar</button>
                <button onClick={() => openEdit(r)} className="cursor-pointer font-medium text-[var(--color-primary)]">Editar</button>
                <button onClick={async () => { if (confirm('¿Borrar alumno?')) { try { await deleteStudent(r.id); reloadStudents(); toast.success('Alumno borrado') } catch (err) { toast.error(err.message || 'No se pudo borrar') } } }}
                  className="cursor-pointer text-[var(--color-muted)] hover:text-red-400">Borrar</button>
              </span>
            )}
          />
        </>
      )}

      {editing && (
        <Modal title={editing.id ? 'Editar alumno' : 'Nuevo alumno'} onClose={() => setEditing(null)}>
          <form onSubmit={onSave} className="space-y-3">
            <label className="block">
              <span className="field-label">Grupo</span>
              <select value={form.group_id} onChange={(e) => setForm({ ...form, group_id: e.target.value })} required className="input">
                <option value="">(elige grupo)</option>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </label>
            <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} placeholder="Nombre" required className="input" />
            <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} placeholder="Apellidos" className="input" />
            <div className="flex gap-3">
              <input value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="Edad" type="number" className="input w-24" />
              <input value={form.parent_email} onChange={(e) => setForm({ ...form, parent_email: e.target.value })} placeholder="Email padres" type="email" className="input flex-1" />
            </div>
            <input value={form.external_id} onChange={(e) => setForm({ ...form, external_id: e.target.value })} placeholder="Id externo (opcional)" className="input" />
            <button className="btn-primary" type="submit">{editing.id ? 'Guardar' : 'Crear'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
