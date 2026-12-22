import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, supabaseConfigurado } from './supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [esAdmin, setEsAdmin] = useState(false)
  const [cargando, setCargando] = useState(supabaseConfigurado)

  useEffect(() => {
    if (!supabaseConfigurado) return
    const { data } = supabase.auth.onAuthStateChange((_evento, nueva) => {
      setSession(nueva)
      if (!nueva) {
        setEsAdmin(false)
        setCargando(false)
        return
      }
      // setTimeout: no hacer llamadas a Supabase dentro del callback de auth (evita bloqueos).
      setTimeout(async () => {
        const { data: ok, error } = await supabase.rpc('gn_es_admin')
        setEsAdmin(!error && ok === true)
        setCargando(false)
      }, 0)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const login = (email, password) =>
    supabase.auth.signInWithPassword({ email, password })
  const logout = () => supabase.auth.signOut()

  return (
    <AuthContext.Provider value={{ session, esAdmin, cargando, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
