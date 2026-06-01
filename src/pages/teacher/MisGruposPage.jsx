import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getActiveSchoolYear } from '../../lib/schoolYears'
import { listGroups } from '../../lib/groups'
import DataTable from '../../components/ui/DataTable'

const BANDS = { infantil: 'Infantil', primaria: 'Primaria', secundaria: 'Secundaria / Teens', adultos: 'Adultos' }

export default function MisGruposPage() {
  const { claims } = useAuth()
  const navigate = useNavigate()
  const [year, setYear] = useState(null)
  const [groups, setGroups] = useState([])

  useEffect(() => {
    (async () => {
      if (!claims?.academyId) return
      const y = await getActiveSchoolYear(claims.academyId)
      setYear(y)
      // RLS: un profe solo recibe sus grupos.
      setGroups(y ? await listGroups(y.id) : [])
    })()
  }, [claims?.academyId])

  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-semibold">Mis grupos {year && <span className="text-base text-[var(--color-muted)]">· {year.name}</span>}</h1>
      <DataTable
        columns={[
          { key: 'name', label: 'Grupo' },
          { key: 'level_label', label: 'Nivel' },
          { key: 'age_band', label: 'Etapa', render: (r) => BANDS[r.age_band] || '—' },
          { key: 'fields', label: 'Criterios', render: (r) => (r.evaluation_fields || []).length },
        ]}
        rows={groups}
        empty="No tienes grupos asignados en el curso activo."
        actions={(r) => (
          <button onClick={() => navigate(`/grupos/${r.id}/evaluar`)}
            className="cursor-pointer font-medium text-[var(--color-primary)]">Evaluar</button>
        )}
      />
    </div>
  )
}
