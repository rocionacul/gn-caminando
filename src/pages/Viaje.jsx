import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fechaLarga } from '../lib/formato'
import { obtenerPublicado, urlFoto } from '../lib/viajes'

export default function Viaje() {
  const { id } = useParams()
  const [viaje, setViaje] = useState(undefined) // undefined = cargando, null = no existe
  const [error, setError] = useState('')

  useEffect(() => {
    obtenerPublicado(id).then(setViaje, () =>
      setError('No pudimos cargar este viaje. Revisá tu conexión y recargá la página.')
    )
  }, [id])

  return (
    <main className="pagina pagina-lectura">
      <p>
        <Link to="/">← Volver al mapa</Link>
      </p>
      {error && <p className="error" role="alert">{error}</p>}
      {viaje === undefined && !error && <p className="aviso">Cargando…</p>}
      {viaje === null && (
        <p className="aviso">Este viaje no existe o todavía no se publicó.</p>
      )}
      {viaje && (
        <article>
          <h1 className="titulo">{viaje.titulo}</h1>
          <p className="meta">
            {viaje.ciudad}, {viaje.pais}
            {viaje.tipo === 'deseo' ? ' · Quiero ir' : viaje.fecha ? ` · ${fechaLarga(viaje.fecha)}` : ''}
          </p>

          {viaje.relato && <div className="relato">{viaje.relato}</div>}

          {viaje.fotos.length > 0 && (
            <ul className="galeria" aria-label="Fotos">
              {viaje.fotos.map((f, i) => (
                <li key={f}>
                  <a href={urlFoto(f)} target="_blank" rel="noopener noreferrer">
                    <img
                      src={urlFoto(f)}
                      alt={`Foto ${i + 1} de ${viaje.titulo}`}
                      loading="lazy"
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}

          {viaje.drive_url && (
            <p>
              <a className="boton" href={viaje.drive_url} target="_blank" rel="noopener noreferrer">
                Ver álbum completo
              </a>
            </p>
          )}
        </article>
      )}
    </main>
  )
}
