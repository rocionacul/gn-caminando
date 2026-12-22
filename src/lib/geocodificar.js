// Nominatim (OpenStreetMap). Política: https://operations.osmfoundation.org/policies/nominatim/
// - Solo se llama al apretar "Buscar ubicación" (sin autocompletado).
// - Como mucho 1 consulta por segundo desde este navegador.
// - El navegador manda el Referer solo: no lo suprimimos.
const URL_BASE = 'https://nominatim.openstreetmap.org/search'
const ESPERA_MS = 1100
let ultimaConsulta = 0

export async function buscarUbicacion(ciudad, pais) {
  const espera = ultimaConsulta + ESPERA_MS - Date.now()
  if (espera > 0) await new Promise((r) => setTimeout(r, espera))
  ultimaConsulta = Date.now()

  const params = new URLSearchParams({
    q: `${ciudad}, ${pais}`,
    format: 'jsonv2',
    limit: '1',
    'accept-language': 'es',
  })
  let resp
  try {
    resp = await fetch(`${URL_BASE}?${params}`)
  } catch {
    throw new Error('No se pudo contactar al buscador de ubicaciones. Revisá tu conexión.')
  }
  if (!resp.ok) throw new Error('El buscador de ubicaciones no respondió bien. Probá en un rato.')
  const datos = await resp.json()
  if (!datos.length) return null
  return {
    lat: Number(datos[0].lat),
    lng: Number(datos[0].lon),
    nombre: datos[0].display_name,
  }
}
