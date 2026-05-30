import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ allow, children }) {
  const { user, claims, loading } = useAuth()
  if (loading) return <div className="p-8 text-[var(--color-muted)]">Cargando…</div>
  if (!user) return <Navigate to="/login" replace />
  if (allow && !allow.includes(claims?.role)) return <Navigate to="/" replace />
  return children
}
