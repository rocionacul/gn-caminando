import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Carta, { CLAVE_CARTA } from '../components/Carta'
import MapaPublico from '../components/MapaPublico'
import { contadores, fechaLarga, porFecha } from '../lib/formato'
import { supabaseConfigurado } from '../lib/supabase'
import { listarPublicados, urlFoto } from '../lib/viajes'

export default function Home() {
  const [viajes, setViajes] = useState(null)
  const [error, setError] = useState('')
  // La carta se abre sola en la primera visita; después, con el botón.
  const [cartaAbierta, setCartaAbierta] = useState(() => {
    try {
      return !localStorage.getItem(CLAVE_CARTA)
    } catch {
      return true
    }
  })

  function cerrarCarta() {
    setCartaAbierta(false)
    try {
      localStorage.setItem(CLAVE_CARTA, '1')
    } catch {
      /* sin almacenamiento: la carta volverá a aparecer, no es grave */
    }
  }

  useEffect(() => {
    if (!supabaseConfigurado) return
    listarPublicados().then(setViajes, () =>
      setError('No pudimos cargar los viajes. Revisá tu conexión y recargá la página.')
    )
  }, [])

  const ordenados = useMemo(() => (viajes ? [...viajes].sort(porFecha) : []), [viajes])
  const { paises, ciudades } = useMemo(() => contadores(viajes ?? []), [viajes])

  return (
    <main className="pagina">
      <header className="cabecera">
        <div>
          <h1 className="titulo">Cuaderno de viajes</h1>
          <p className="subtitulo">Lugares recorridos y lugares por recorrer</p>
        </div>
        <button type="button" className="secundario" onClick={() => setCartaAbierta(true)}>
          ✉ Leer la carta
        </button>
      </header>
      <Carta abierta={cartaAbierta} onCerrar={cerrarCarta} />

      {error && <p className="error" role="alert">{error}</p>}
      {!viajes && !error && <p className="aviso">Cargando…</p>}

      {viajes && (
        <>
          <section className="contadores" aria-label="Resumen">
            <div>
              <strong>{paises}</strong>
              <span>{paises === 1 ? 'país' : 'países'}</span>
            </div>
            <div>
              <strong>{ciudades}</strong>
              <span>{ciudades === 1 ? 'ciudad' : 'ciudades'}</span>
            </div>
          </section>

          <section aria-label="Mapa de viajes">
            <MapaPublico viajes={viajes} />
            <ul className="leyenda" aria-label="Leyenda del mapa">
              <li><span className="muestra muestra-visitado">✓</span> Visitado</li>
              <li><span className="muestra muestra-deseo">★</span> Quiero ir</li>
            </ul>
          </section>

          <section aria-labelledby="titulo-lista">
            <h2 id="titulo-lista" className="titulo">Todos los viajes</h2>
            {ordenados.length === 0 && (
              <p className="aviso">Todavía no hay viajes publicados.</p>
            )}
            <ul className="lista-viajes">
              {ordenados.map((v) => (
                <li key={v.id}>
                  <Link to={`/viaje/${v.id}`}>
                    {v.fotos[0] ? (
                      <img src={urlFoto(v.fotos[0])} alt="" loading="lazy" />
                    ) : (
                      <div className="sin-foto" aria-hidden="true">{v.tipo === 'deseo' ? '★' : '✓'}</div>
                    )}
                    <div>
                      <strong>{v.titulo}</strong>
                      <span>{v.ciudad}, {v.pais}</span>
                      <span>{v.tipo === 'deseo' ? 'Quiero ir' : fechaLarga(v.fecha)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  )
}
