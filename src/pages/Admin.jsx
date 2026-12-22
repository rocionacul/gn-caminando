import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { borrarViaje, listarViajes, mensajeError } from '../lib/viajes'

export default function Admin() {
  const { session, logout } = useAuth()
  const location = useLocation()
  const [viajes, setViajes] = useState(null)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState(location.state?.aviso ?? '')

  useEffect(() => {
    listarViajes().then(setViajes, (e) => setError(mensajeError(e)))
  }, [])

  async function onBorrar(v) {
    if (!window.confirm(`¿Borrar "${v.titulo}"? Se borran también sus fotos y no se puede deshacer.`))
      return
    setError('')
    setAviso('')
    try {
      const archivosOk = await borrarViaje(v)
      setViajes((lista) => lista.filter((x) => x.id !== v.id))
      setAviso(
        archivosOk
          ? 'Viaje borrado.'
          : 'Viaje borrado, pero no se pudieron borrar algunas fotos del almacenamiento.'
      )
    } catch (e) {
      setError(mensajeError(e))
    }
  }

  return (
    <main className="pagina">
      <header className="barra">
        <h1 className="titulo">Administración</h1>
        <button className="secundario" onClick={logout}>
          Salir
        </button>
      </header>
      <p className="aviso">Sesión iniciada como {session.user.email}.</p>
      <p>
        <Link to="/admin/nuevo" className="boton">
          + Nuevo viaje
        </Link>{' '}
        <Link to="/" className="boton secundario">
          Ver el sitio
        </Link>
      </p>

      {aviso && <p className="ok" role="status">{aviso}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {!viajes && !error && <p className="aviso">Cargando…</p>}
      {viajes?.length === 0 && <p className="aviso">Todavía no hay viajes. ¡Cargá el primero!</p>}

      <ul className="lista-admin">
        {viajes?.map((v) => (
          <li key={v.id}>
            <div>
              <strong>{v.titulo}</strong>
              <div className="aviso">
                {v.ciudad}, {v.pais} · {v.fecha ?? 'sin fecha'} ·{' '}
                {v.tipo === 'deseo' ? 'Quiero ir' : 'Visitado'}
              </div>
              <span className={`etiqueta ${v.publicado ? 'pub' : ''}`}>
                {v.publicado ? 'Publicado' : 'Borrador'}
              </span>
            </div>
            <div className="acciones">
              <Link to={`/admin/editar/${v.id}`} className="boton secundario">
                Editar
              </Link>
              <button className="peligro" onClick={() => onBorrar(v)}>
                Borrar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
