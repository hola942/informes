import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { listSchoolYears, createSchoolYear, activateSchoolYear, closeSchoolYear } from '../../lib/schoolYears'
import { currentAcademicYear, nextAcademicYear } from '../../lib/academicYear'
import DataTable from '../../components/ui/DataTable'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'

export default function CursosPage() {
  const { claims } = useAuth()
  const toast = useToast()
  const [years, setYears] = useState([])
  const [modal, setModal] = useState(false)
  const [name, setName] = useState('')

  async function reload() {
    if (claims?.academyId) setYears(await listSchoolYears(claims.academyId))
  }
  useEffect(() => { reload() }, [claims?.academyId])

  async function onCreate(e) {
    e.preventDefault()
    try {
      await createSchoolYear(claims.academyId, name)
      setName(''); setModal(false); reload(); toast.success('Curso creado')
    } catch (err) {
      toast.error(err.message || 'No se pudo crear el curso')
    }
  }

  function openNew() { setName(currentAcademicYear()); setModal(true) }

  // Cierra el curso activo y crea+activa el siguiente automáticamente.
  async function closeAndOpenNext(active) {
    try {
      await closeSchoolYear(active.id)
      const created = await createSchoolYear(claims.academyId, nextAcademicYear(active.name))
      await activateSchoolYear(created.id)
      reload(); toast.success(`Curso ${created.name} abierto`)
    } catch (err) {
      toast.error(err.message || 'No se pudo cambiar de curso')
    }
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Cursos escolares</h1>
        <button onClick={openNew}
          className="btn-primary">Nuevo curso</button>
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
          : <button onClick={async () => { try { await activateSchoolYear(r.id); reload(); toast.success('Curso activado') } catch (err) { toast.error(err.message || 'No se pudo activar') } }}
              className="text-[var(--color-primary)]">Activar</button>}
      />

      {modal && (
        <Modal title="Nuevo curso escolar" onClose={() => setModal(false)}>
          <form onSubmit={onCreate} className="space-y-4">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="2025-2026" required
              className="input" />
            <button className="btn-primary">Crear</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
