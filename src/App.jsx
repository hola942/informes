import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import ConfiguracionPage from './pages/admin/ConfiguracionPage'
import CursosPage from './pages/admin/CursosPage'
import GruposPage from './pages/admin/GruposPage'
import AlumnosPage from './pages/admin/AlumnosPage'

export default function App() {
  const { user, claims, loading } = useAuth()
  if (loading) return <div className="p-8 text-[var(--color-muted)]">Cargando…</div>
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<HomeRedirect role={claims?.role} />} />
        <Route path="configuracion" element={
          <ProtectedRoute allow={['admin', 'superadmin']}><ConfiguracionPage /></ProtectedRoute>
        } />
        <Route path="cursos" element={
          <ProtectedRoute allow={['admin', 'superadmin']}><CursosPage /></ProtectedRoute>
        } />
        <Route path="grupos" element={
          <ProtectedRoute allow={['admin', 'superadmin']}><GruposPage /></ProtectedRoute>
        } />
        <Route path="alumnos" element={
          <ProtectedRoute allow={['admin', 'superadmin']}><AlumnosPage /></ProtectedRoute>
        } />
      </Route>
    </Routes>
  )
}

function HomeRedirect({ role }) {
  if (role === 'admin' || role === 'superadmin') return <Navigate to="/configuracion" replace />
  return <div className="p-8">Bienvenido. (Pantallas de profe en Fase 2.)</div>
}
