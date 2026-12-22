import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'

export default function RutaProtegida({ children }) {
  const { session, esAdmin, cargando } = useAuth()
  if (cargando) return <p className="aviso">Cargando…</p>
  if (!session) return <Navigate to="/admin/login" replace />
  if (!esAdmin)
    return (
      <main className="pagina">
        <p className="error" role="alert">
          Esta cuenta no tiene permiso de administración.
        </p>
      </main>
    )
  return children
}
