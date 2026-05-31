import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { listSchoolYears, createSchoolYear, activateSchoolYear, closeSchoolYear } from '../../lib/schoolYears'
import { currentAcademicYear, nextAcademicYear } from '../../lib/academicYear'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'

export default function CursosPage() {
  const { claims } = useAuth()
  const [years, setYears] = useState([])
  const [modal, setModal] = useState(false)
  const [name, setName] = useState('')

  async function reload() {
    if (claims?.academyId) setYears(await listSchoolYears(claims.academyId))
  }
  useEffect(() => { reload() }, [claims?.academyId])

  async function onCreate(e) {
    e.preventDefault()
    await createSchoolYear(claims.academyId, name)
    setName(''); setModal(false); reload()
  }

  function openNew() { setName(currentAcademicYear()); setModal(true) }

  // Cierra el curso activo y crea+activa el siguiente automáticamente.
  async function closeAndOpenNext(active) {
    await closeSchoolYear(active.id)
    const created = await createSchoolYear(claims.academyId, nextAcademicYear(active.name))
    await activateSchoolYear(created.id)
    reload()
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Cursos escolares</h1>
        <button onClick={openNew}
          className="rounded-lg bg-[var(--color-primary)] px-4 py-2 font-medium text-black">Nuevo curso</button>
      </div>

      <DataTable
        columns={[
          { key: 'name', label: 'Curso' },
          { key: 'status', label: 'Estado', render: (r) => r.status === 'active'
            ? <span className="rounded bg-green-500/20 px-2 py-0.5 text-green-300">Activo</span>
            : <span className="text-[var(--color-muted)]">Cerrado</span> },
        ]}
        rows={years}
        empty="Aún no hay cursos. Crea el primero."
        actions={(r) => r.status === 'active'
          ? <button onClick={async () => { if (confirm(`¿Cerrar ${r.name} y abrir ${nextAcademicYear(r.name)}?`)) closeAndOpenNext(r) }}
              className="text-[var(--color-primary)]">Cerrar y abrir siguiente</button>
          : <button onClick={async () => { await activateSchoolYear(r.id); reload() }}
              className="text-[var(--color-primary)]">Activar</button>}
      />

      {modal && (
        <Modal title="Nuevo curso escolar" onClose={() => setModal(false)}>
          <form onSubmit={onCreate} className="space-y-4">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="2025-2026" required
              className="w-full rounded-lg bg-[var(--color-surface-2)] px-3 py-2 outline-none" />
            <button className="rounded-lg bg-[var(--color-primary)] px-4 py-2 font-medium text-black">Crear</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
