import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const ITEMS = [
  { to: '/mis-grupos', label: 'Mis grupos', roles: ['teacher'] },
  { to: '/cursos', label: 'Cursos', roles: ['admin', 'superadmin'] },
  { to: '/grupos', label: 'Grupos', roles: ['admin', 'superadmin'] },
  { to: '/profes', label: 'Profesores', roles: ['admin', 'superadmin'] },
  { to: '/alumnos', label: 'Alumnos', roles: ['admin', 'superadmin', 'teacher'] },
  { to: '/configuracion', label: 'Configuración', roles: ['admin', 'superadmin'] },
]

export default function Sidebar() {
  const { claims, signOut } = useAuth()
  const items = ITEMS.filter((i) => i.roles.includes(claims?.role))
  return (
    <aside className="flex w-60 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <div className="mb-6 text-lg font-semibold">Informes</div>
      <nav className="flex flex-col gap-1">
        {items.map((i) => (
          <NavLink key={i.to} to={i.to}
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-[var(--color-surface-2)] text-white' : 'text-[var(--color-muted)] hover:text-white'}`}>
            {i.label}
          </NavLink>
        ))}
      </nav>
      <button onClick={signOut}
        className="mt-auto rounded-lg px-3 py-2 text-left text-sm text-[var(--color-muted)] hover:text-white">
        Salir
      </button>
    </aside>
  )
}
