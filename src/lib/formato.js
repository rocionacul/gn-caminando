export function fechaLarga(fecha) {
  if (!fecha) return ''
  const [a, m, d] = fecha.split('-').map(Number)
  return new Date(a, m - 1, d).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export const claveCiudad = (v) => `${v.ciudad.trim().toLowerCase()}|${v.pais.trim().toLowerCase()}`

// Cronológico; los "quiero ir" sin fecha van al final.
export function porFecha(a, b) {
  if (a.fecha && b.fecha) return a.fecha.localeCompare(b.fecha) || a.created_at.localeCompare(b.created_at)
  if (a.fecha) return -1
  if (b.fecha) return 1
  return a.created_at.localeCompare(b.created_at)
}

export function contadores(viajes) {
  const visitados = viajes.filter((v) => v.tipo === 'visitado')
  return {
    paises: new Set(visitados.map((v) => v.pais.trim().toLowerCase())).size,
    ciudades: new Set(visitados.map(claveCiudad)).size,
  }
}
