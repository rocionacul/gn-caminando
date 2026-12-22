import { useEffect } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'

const icono = L.divIcon({
  className: 'pin-admin',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
})

function Centrar({ pos }) {
  const map = useMap()
  useEffect(() => {
    map.setView([pos.lat, pos.lng], Math.max(map.getZoom(), 8))
  }, [map, pos.lat, pos.lng])
  return null
}

function ClicParaMover({ onMover }) {
  useMapEvents({ click: (e) => onMover({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return null
}

export default function MiniMapa({ pos, onMover }) {
  return (
    <MapContainer center={[pos.lat, pos.lng]} zoom={8} className="mini-mapa" scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker
        position={[pos.lat, pos.lng]}
        icon={icono}
        draggable
        eventHandlers={{
          dragend: (e) => {
            const p = e.target.getLatLng()
            onMover({ lat: p.lat, lng: p.lng })
          },
        }}
      />
      <Centrar pos={pos} />
      <ClicParaMover onMover={onMover} />
    </MapContainer>
  )
}
