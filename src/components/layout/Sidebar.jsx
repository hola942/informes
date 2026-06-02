import { NavLink } from 'react-router-dom'
import { Home, GraduationCap, CalendarDays, LayoutGrid, ClipboardList, Users, UserRound, Settings, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const ITEMS = [
  { to: '/inicio', label: 'Inicio', roles: ['admin', 'superadmin'], icon: Home },
  { to: '/mis-grupos', label: 'Mis grupos', roles: ['teacher'], icon: GraduationCap },
  { to: '/cursos', label: 'Cursos', roles: ['admin', 'superadmin'], icon: CalendarDays },
  { to: '/grupos', label: 'Grupos', roles: ['admin', 'superadmin'], icon: LayoutGrid },
  { to: '/evaluaciones', label: 'Evaluaciones', roles: ['admin', 'superadmin', 'teacher'], icon: ClipboardList },
  { to: '/profes', label: 'Profesores', roles: ['admin', 'superadmin'], icon: Users },
  { to: '/alumnos', label: 'Alumnos', roles: ['admin', 'superadmin', 'teacher'], icon: UserRound },
  { to: '/configuracion', label: 'Configuración', roles: ['admin', 'superadmin'], icon: Settings },
]

export default function Sidebar() {
  const { user, claims, signOut } = useAuth()
  const items = ITEMS.filter((i) => i.roles.includes(claims?.role))
  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="flex h-16 items-center gap-2 px-5">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-[var(--color-primary)] font-extrabold text-white">I</span>
        <span className="text-lg font-extrabold tracking-tight">Informes</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--color-pastel-lav)] text-[var(--color-primary)]'
                  : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]'
              }`}>
            <Icon size={18} strokeWidth={2} className="shrink-0" />
            <span className="flex-1">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[var(--color-border)] p-3">
        <div className="mb-1 flex items-center gap-3 px-3 py-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--color-pastel-lav)] text-xs font-bold text-[var(--color-primary)]">
            {(user?.email?.[0] || 'U').toUpperCase()}
          </span>
          <span className="flex-1 truncate text-xs text-[var(--color-muted)]">{user?.email}</span>
        </div>
        <button onClick={signOut}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--color-muted)] transition-colors hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]">
          <LogOut size={18} strokeWidth={2} />
          Salir
        </button>
      </div>
    </aside>
  )
}
