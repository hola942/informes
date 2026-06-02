import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import ConfiguracionPage from './pages/admin/ConfiguracionPage'
import CursosPage from './pages/admin/CursosPage'
import GruposPage from './pages/admin/GruposPage'
import AlumnosPage from './pages/admin/AlumnosPage'
import ProfesPage from './pages/admin/ProfesPage'
import MisGruposPage from './pages/teacher/MisGruposPage'
import InicioPage from './pages/InicioPage'
import EvaluacionesPage from './pages/EvaluacionesPage'
import GrupoEvaluacionPage from './pages/GrupoEvaluacionPage'
import EvaluacionAlumnoPage from './pages/EvaluacionAlumnoPage'

export default function App() {
  const { user, claims, loading } = useAuth()
  if (loading) return <div className="p-8 text-[var(--color-muted)]">Cargando…</div>
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<HomeRedirect role={claims?.role} />} />
        <Route path="inicio" element={
          <ProtectedRoute allow={['admin', 'superadmin']}><InicioPage /></ProtectedRoute>
        } />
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
          <ProtectedRoute allow={['admin', 'superadmin', 'teacher']}><AlumnosPage /></ProtectedRoute>
        } />
        <Route path="profes" element={
          <ProtectedRoute allow={['admin', 'superadmin']}><ProfesPage /></ProtectedRoute>
        } />
        <Route path="mis-grupos" element={
          <ProtectedRoute allow={['teacher']}><MisGruposPage /></ProtectedRoute>
        } />
        <Route path="evaluaciones" element={
          <ProtectedRoute allow={['admin', 'superadmin', 'teacher']}><EvaluacionesPage /></ProtectedRoute>
        } />
        <Route path="grupos/:groupId/evaluar" element={
          <ProtectedRoute allow={['admin', 'superadmin', 'teacher']}><GrupoEvaluacionPage /></ProtectedRoute>
        } />
        <Route path="grupos/:groupId/alumno/:studentId" element={
          <ProtectedRoute allow={['admin', 'superadmin', 'teacher']}><EvaluacionAlumnoPage /></ProtectedRoute>
        } />
      </Route>
    </Routes>
  )
}

function HomeRedirect({ role }) {
  if (role === 'admin' || role === 'superadmin') return <Navigate to="/inicio" replace />
  if (role === 'teacher') return <Navigate to="/mis-grupos" replace />
  return <div className="p-8">Bienvenido.</div>
}
