import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyAcademy } from '../lib/academy'
import { getDashboardSummary } from '../lib/dashboard'
import { currentTrimester } from '../lib/trimester'

function Step({ done, label, onClick }) {
  if (done) return <span className="chip" style={{ background: 'var(--color-pastel-green)' }}>✓ {label}</span>
  return (
    <button onClick={onClick} className="chip cursor-pointer"
      style={{ background: 'var(--color-pastel-lav)', color: 'var(--color-primary)' }}>
      {label} →
    </button>
  )
}

export default function InicioPage() {
  const { claims } = useAuth()
  const navigate = useNavigate()
  const [academy, setAcademy] = useState(null)
  const [trimester, setTrimester] = useState(currentTrimester())
  const [data, setData] = useState(null)

  useEffect(() => { if (claims?.academyId) getMyAcademy(claims.academyId).then(setAcademy) }, [claims?.academyId])
  useEffect(() => { if (claims?.academyId) getDashboardSummary(claims.academyId, trimester).then(setData) }, [claims?.academyId, trimester])

  const c = data?.checklist
  const allDone = c && c.activeCourse && c.groups && c.students && c.teachers

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Hola, {academy?.name || ''} 👋</h1>
          <p className="text-sm text-[var(--color-muted)]">
            {data?.year ? `Curso ${data.year.name}` : 'Sin curso activo'} · {trimester}º Trimestre
          </p>
        </div>
        <select value={trimester} onChange={(e) => setTrimester(Number(e.target.value))} className="input w-auto">
          <option value={1}>1º Trim.</option><option value={2}>2º Trim.</option><option value={3}>3º Trim.</option>
        </select>
      </div>

      <div className="card mb-5 p-5">
        <div className="mb-3 font-semibold">Primeros pasos</div>
        {allDone ? (
          <span className="chip" style={{ background: 'var(--color-pastel-green)' }}>✓ Todo listo</span>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Step done={c?.activeCourse} label="Crear y activar curso" onClick={() => navigate('/cursos')} />
            <Step done={c?.groups} label="Crear grupos" onClick={() => navigate('/grupos')} />
            <Step done={c?.students} label="Añadir alumnos" onClick={() => navigate('/alumnos')} />
            <Step done={c?.teachers} label="Invitar profesores" onClick={() => navigate('/profes')} />
          </div>
        )}
      </div>

      <div className="mb-5 grid grid-cols-3 gap-4">
        <div className="card p-5"><div className="text-sm text-[var(--color-muted)]">Grupos</div><div className="text-3xl font-extrabold">{data?.totals.groups ?? '—'}</div></div>
        <div className="card p-5"><div className="text-sm text-[var(--color-muted)]">Alumnos</div><div className="text-3xl font-extrabold">{data?.totals.students ?? '—'}</div></div>
        <div className="card p-5"><div className="text-sm text-[var(--color-muted)]">Evaluaciones completadas</div><div className="text-3xl font-extrabold">{data?.totals.completed ?? '—'}<span className="text-base text-[var(--color-muted)]">/{data?.totals.students ?? 0}</span></div></div>
      </div>

      <div className="card mb-5 p-5">
        <div className="mb-3 font-semibold">Progreso por grupo ({trimester}º trim.)</div>
        {(data?.perGroup || []).length === 0 ? (
          <p className="text-sm text-[var(--color-muted)]">Aún no hay grupos.</p>
        ) : data.perGroup.map((g) => {
          const pct = g.students ? Math.round((g.completed / g.students) * 100) : 0
          return (
            <div key={g.id} className="mb-3 last:mb-0">
              <div className="mb-1 flex justify-between text-sm"><span>{g.name}</span><span className="text-[var(--color-muted)]">{g.completed}/{g.students}</span></div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-2)]"><div className="h-full rounded-full bg-[var(--color-primary)]" style={{ width: `${pct}%` }} /></div>
            </div>
          )
        })}
      </div>

      <div className="card border-dashed p-5 opacity-70">
        <div className="font-semibold">Informes <span className="text-xs font-normal text-[var(--color-muted)]">· se activará al generar informes (próxima fase)</span></div>
        <div className="mt-2 flex gap-6 text-sm text-[var(--color-muted)]"><span>Pendientes: —</span><span>Aprobados: —</span><span>Enviados: —</span></div>
      </div>
    </div>
  )
}
