import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getActiveSchoolYear } from '../../lib/schoolYears'
import { listGroups } from '../../lib/groups'
import { listTeachers, createTeacher, setTeacherActive, listTeacherGroupIds, assignTeacherGroups } from '../../lib/teachers'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'

export default function ProfesPage() {
  const { claims } = useAuth()
  const [teachers, setTeachers] = useState([])
  const [year, setYear] = useState(null)
  const [groups, setGroups] = useState([])
  const [newModal, setNewModal] = useState(false)
  const [form, setForm] = useState({ email: '', fullName: '' })
  const [msg, setMsg] = useState(null)
  const [assigning, setAssigning] = useState(null) // teacher | null
  const [assignSel, setAssignSel] = useState([])

  async function reload() {
    if (!claims?.academyId) return
    setTeachers(await listTeachers(claims.academyId))
    const y = await getActiveSchoolYear(claims.academyId)
    setYear(y)
    setGroups(y ? await listGroups(y.id) : [])
  }
  useEffect(() => { reload() }, [claims?.academyId])

  async function onCreate(e) {
    e.preventDefault()
    setMsg('Creando…')
    try {
      await createTeacher({ email: form.email, fullName: form.fullName, academyId: claims.academyId })
      setMsg('Profe creado. Le ha llegado un email para poner su contraseña.')
      setForm({ email: '', fullName: '' }); setNewModal(false); reload()
    } catch (err) {
      setMsg('Error: ' + (err.message || 'no se pudo crear'))
    }
  }

  async function openAssign(t) {
    if (!year) { setMsg('No hay curso activo para asignar grupos.'); return }
    setAssigning(t)
    setAssignSel(await listTeacherGroupIds(t.id, year.id))
  }
  function toggleAssign(gid) {
    setAssignSel((s) => s.includes(gid) ? s.filter((x) => x !== gid) : [...s, gid])
  }
  async function saveAssign() {
    await assignTeacherGroups(assigning.id, assignSel, year.id)
    setAssigning(null); reload()
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Profesores</h1>
        <button onClick={() => { setMsg(null); setNewModal(true) }}
          className="rounded-lg bg-[var(--color-primary)] px-4 py-2 font-medium text-black">Nuevo profe</button>
      </div>

      {msg && <p className="mb-4 text-sm text-[var(--color-muted)]">{msg}</p>}

      <DataTable
        columns={[
          { key: 'full_name', label: 'Nombre' },
          { key: 'email', label: 'Email' },
          { key: 'is_active', label: 'Estado', render: (r) => r.is_active
            ? <span className="text-green-300">Activo</span>
            : <span className="text-[var(--color-muted)]">Desactivado</span> },
        ]}
        rows={teachers}
        empty="Aún no hay profes."
        actions={(r) => (
          <span className="flex justify-end gap-3">
            <button onClick={() => openAssign(r)} className="text-[var(--color-primary)]">Asignar grupos</button>
            <button onClick={async () => { await setTeacherActive(r.id, !r.is_active); reload() }}
              className="text-[var(--color-muted)] hover:text-white">{r.is_active ? 'Desactivar' : 'Activar'}</button>
          </span>
        )}
      />

      {newModal && (
        <Modal title="Nuevo profe" onClose={() => setNewModal(false)}>
          <form onSubmit={onCreate} className="space-y-3">
            <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Nombre completo" required
              className="w-full rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" type="email" required
              className="w-full rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
            <p className="text-xs text-[var(--color-muted)]">Recibirá un email para establecer su contraseña.</p>
            <button className="rounded-lg bg-[var(--color-primary)] px-4 py-2 font-medium text-black">Crear y enviar invitación</button>
          </form>
        </Modal>
      )}

      {assigning && (
        <Modal title={`Asignar grupos · ${assigning.full_name}`} onClose={() => setAssigning(null)}>
          <div className="space-y-3">
            <p className="text-sm text-[var(--color-muted)]">Curso activo: {year?.name}</p>
            <div className="flex flex-col gap-1">
              {groups.length === 0 && <p className="text-sm text-[var(--color-muted)]">No hay grupos en el curso activo.</p>}
              {groups.map((g) => (
                <label key={g.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={assignSel.includes(g.id)} onChange={() => toggleAssign(g.id)} />
                  {g.name}{g.level_label ? ` · ${g.level_label}` : ''}
                </label>
              ))}
            </div>
            <button onClick={saveAssign} className="rounded-lg bg-[var(--color-primary)] px-4 py-2 font-medium text-black">Guardar asignación</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
