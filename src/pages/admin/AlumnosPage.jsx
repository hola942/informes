import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getActiveSchoolYear } from '../../lib/schoolYears'
import { listGroups } from '../../lib/groups'
import { listStudents, createStudent, deleteStudent, existingExternalIds, bulkInsertStudents } from '../../lib/students'
import { parseStudentsCsv } from '../../lib/csv'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'

const emptyForm = { first_name: '', last_name: '', age: '', parent_email: '', external_id: '' }

export default function AlumnosPage() {
  const { claims } = useAuth()
  const [groups, setGroups] = useState([])
  const [groupId, setGroupId] = useState('')
  const [students, setStudents] = useState([])
  const [modal, setModal] = useState(false)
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

  async function onCreate(e) {
    e.preventDefault()
    await createStudent({
      academy_id: claims.academyId, group_id: groupId,
      first_name: form.first_name, last_name: form.last_name || null,
      age: form.age ? Number(form.age) : null, parent_email: form.parent_email || null,
      external_id: form.external_id || null,
    })
    setForm(emptyForm); setModal(false); reloadStudents()
  }

  async function onCsv(e) {
    const file = e.target.files?.[0]; if (!file) return
    setImportMsg('Procesando…')
    const text = await file.text()
    const { rows, errors } = parseStudentsCsv(text)
    const existing = await existingExternalIds(claims.academyId)
    const toInsert = rows
      .filter((r) => !(r.external_id && existing.has(r.external_id)))
      .map((r) => ({ ...r, academy_id: claims.academyId, group_id: groupId }))
    const skipped = rows.length - toInsert.length
    if (toInsert.length) await bulkInsertStudents(toInsert)
    setImportMsg(`Creados ${toInsert.length} · saltados ${skipped} (ya existían) · ${errors.length} con error`)
    e.target.value = ''
    reloadStudents()
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Alumnos</h1>
        <div className="flex items-center gap-3">
          <select value={groupId} onChange={(e) => setGroupId(e.target.value)}
            className="rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none">
            {groups.length === 0 && <option value="">(sin grupos)</option>}
            {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <label className="cursor-pointer rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm">
            Importar CSV
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={onCsv} disabled={!groupId} />
          </label>
          <button onClick={() => setModal(true)} disabled={!groupId}
            className="rounded-lg bg-[var(--color-primary)] px-4 py-2 font-medium text-black disabled:opacity-50">Nuevo alumno</button>
        </div>
      </div>

      {importMsg && <p className="mb-4 text-sm text-green-400">{importMsg}</p>}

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
          <button onClick={async () => { if (confirm('¿Borrar alumno?')) { await deleteStudent(r.id); reloadStudents() } }}
            className="text-[var(--color-muted)] hover:text-red-400">Borrar</button>
        )}
      />

      {modal && (
        <Modal title="Nuevo alumno" onClose={() => setModal(false)}>
          <form onSubmit={onCreate} className="space-y-3">
            <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} placeholder="Nombre" required
              className="w-full rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
            <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} placeholder="Apellidos"
              className="w-full rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
            <div className="flex gap-3">
              <input value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="Edad" type="number"
                className="w-24 rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
              <input value={form.parent_email} onChange={(e) => setForm({ ...form, parent_email: e.target.value })} placeholder="Email padres" type="email"
                className="flex-1 rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
            </div>
            <input value={form.external_id} onChange={(e) => setForm({ ...form, external_id: e.target.value })} placeholder="Id externo (opcional)"
              className="w-full rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
            <button className="rounded-lg bg-[var(--color-primary)] px-4 py-2 font-medium text-black">Crear</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
