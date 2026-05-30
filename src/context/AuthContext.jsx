import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signOut as fbSignOut } from 'firebase/auth'
import { auth } from '../lib/firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [claims, setClaims] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      if (u) {
        const token = await u.getIdTokenResult()
        setUser(u)
        // OJO: el rol de la app está en user_role (role es reservado por PostgREST)
        setClaims({ role: token.claims.user_role, academyId: token.claims.academy_id })
      } else {
        setUser(null); setClaims(null)
      }
      setLoading(false)
    })
  }, [])

  const value = { user, claims, loading, signOut: () => fbSignOut(auth) }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
