import { useEffect, useMemo } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { claveCiudad, fechaLarga, porFecha } from '../lib/formato'
import { urlFoto } from '../lib/viajes'

const crearIcono = (tipo) =>
  L.divIcon({
    className: `pin pin-${tipo}`,
    html: `<span>${tipo === 'visitado' ? '✓' : '★'}</span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -32],
  })
const ICONOS = { visitado: crearIcono('visitado'), deseo: crearIcono('deseo') }

function AjustarVista({ puntos }) {
  const map = useMap()
  useEffect(() => {
    if (!puntos.length) return
    if (puntos.length === 1) map.setView(puntos[0], 6)
    else map.fitBounds(puntos, { padding: [40, 40], maxZoom: 7 })
  }, [map, puntos])
  return null
}

export default function MapaPublico({ viajes }) {
  // Un pin por ciudad; si hay varios viajes, el pin los lista todos.
  const grupos = useMemo(() => {
    const m = new Map()
    for (const v of [...viajes].sort(porFecha)) {
      const k = claveCiudad(v)
      if (!m.has(k)) m.set(k, { k, ciudad: v.ciudad, pais: v.pais, lat: v.lat, lng: v.lng, viajes: [] })
      m.get(k).viajes.push(v)
    }
    return [...m.values()]
  }, [viajes])
  const puntos = useMemo(() => grupos.map((g) => [g.lat, g.lng]), [grupos])

  return (
    <MapContainer center={[20, 0]} zoom={2} className="mapa" worldCopyJump>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <AjustarVista puntos={puntos} />
      {grupos.map((g) => {
        const tipo = g.viajes.some((v) => v.tipo === 'visitado') ? 'visitado' : 'deseo'
        return (
          <Marker
            key={g.k}
            position={[g.lat, g.lng]}
            icon={ICONOS[tipo]}
            alt={`${g.ciudad}, ${g.pais}`}
            title={`${g.ciudad}, ${g.pais}`}
          >
            <Popup maxHeight={320}>
              <div className="popup">
                <p className="popup-lugar">
                  {g.ciudad}, {g.pais}
                </p>
                {g.viajes.map((v) => (
                  <article key={v.id} className="popup-viaje">
                    {v.fotos[0] && <img src={urlFoto(v.fotos[0])} alt="" loading="lazy" />}
                    <h3>{v.titulo}</h3>
                    <p className="popup-fecha">
                      {v.tipo === 'deseo' ? 'Quiero ir' : fechaLarga(v.fecha)}
                    </p>
                    <Link to={`/viaje/${v.id}`}>Leer más</Link>
                  </article>
                ))}
              </div>
            </Popup>
          </Marker>
        )
      })}
    </MapContainer>
  )
}
