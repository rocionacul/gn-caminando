import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { supabaseConfigurado } from '../lib/supabase'

export default function Login() {
  const { session, esAdmin, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (session && esAdmin) return <Navigate to="/admin" replace />

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setEnviando(true)
    const { error } = await login(email.trim(), password)
    setEnviando(false)
    if (error) {
      setError(
        error.message === 'Invalid login credentials'
          ? 'Email o contraseña incorrectos.'
          : 'No se pudo ingresar. Probá de nuevo en un momento.'
      )
      return
    }
    navigate('/admin', { replace: true })
  }

  return (
    <main className="pagina pagina-angosta">
      <h1 className="titulo">Ingresar</h1>
      {!supabaseConfigurado && (
        <p className="error" role="alert">
          Falta configurar Supabase: copiá <code>.env.example</code> a{' '}
          <code>.env.local</code> y completá los datos.
        </p>
      )}
      <form onSubmit={onSubmit} className="formulario">
        <label>
          Email
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={enviando || !supabaseConfigurado}>
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </main>
  )
}
