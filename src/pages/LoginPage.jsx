import { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../lib/firebase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch {
      setError('Credenciales incorrectas')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen grid place-items-center">
      <form onSubmit={onSubmit}
        className="card w-full max-w-sm space-y-4 p-8">
        <div className="mb-2 flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--color-primary)] font-extrabold text-white">I</span>
          <h1 className="text-xl font-extrabold tracking-tight">Informes</h1>
        </div>
        <input className="input"
          type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input"
          type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button disabled={busy}
          className="w-full rounded-lg bg-[var(--color-primary)] px-3 py-2 font-medium text-black disabled:opacity-50">
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
