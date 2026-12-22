import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import FormViaje from '../components/FormViaje'
import { mensajeError, obtenerViaje } from '../lib/viajes'

export default function AdminForm() {
  const { id } = useParams()
  const [viaje, setViaje] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) obtenerViaje(id).then(setViaje, (e) => setError(mensajeError(e)))
  }, [id])

  return (
    <main className="pagina pagina-angosta">
      <p>
        <Link to="/admin">← Volver al listado</Link>
      </p>
      <h1 className="titulo">{id ? 'Editar viaje' : 'Nuevo viaje'}</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {id && !viaje && !error && <p className="aviso">Cargando…</p>}
      {(!id || viaje) && <FormViaje key={id ?? 'nuevo'} viaje={viaje} />}
    </main>
  )
}
