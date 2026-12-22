import { supabase } from './supabase'

export const TABLA = 'gn_viajes'
export const BUCKET = 'gn_fotos'
export const MAX_FOTOS = 6

export const urlFoto = (ruta) =>
  supabase.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl

export function mensajeError(err) {
  const m = err?.message || ''
  if (m.includes('row-level security') || err?.code === '42501')
    return 'No tenés permiso para hacer esto. Volvé a ingresar e intentá de nuevo.'
  if (m.includes('Failed to fetch') || m.includes('NetworkError'))
    return 'No hay conexión con el servidor. Revisá tu internet e intentá de nuevo.'
  if (m.includes('JWT') || m.includes('expired'))
    return 'Tu sesión venció. Volvé a ingresar.'
  return `Ocurrió un error: ${m || 'desconocido'}`
}

export async function listarViajes() {
  const { data, error } = await supabase
    .from(TABLA)
    .select('*')
    .order('fecha', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function obtenerViaje(id) {
  const { data, error } = await supabase.from(TABLA).select('*').eq('id', id).single()
  if (error) throw error
  return data
}

// Inserta (alta) o actualiza (edición). El select().single() hace que falle
// si la base no tocó ninguna fila (por ejemplo, por permisos).
export async function guardarViaje(id, datos, esNuevo) {
  const q = esNuevo
    ? supabase.from(TABLA).insert({ id, ...datos })
    : supabase.from(TABLA).update(datos).eq('id', id)
  const { data, error } = await q.select().single()
  if (error) throw error
  return data
}

export async function subirFoto(ruta, blob) {
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(ruta, blob, { contentType: 'image/jpeg', cacheControl: '31536000' })
  if (error) throw error
}

export async function borrarArchivos(rutas) {
  if (!rutas.length) return
  const { error } = await supabase.storage.from(BUCKET).remove(rutas)
  if (error) throw error
}

// Borra la fila y después los archivos. Devuelve true si los archivos también se borraron.
export async function borrarViaje(viaje) {
  const { data, error } = await supabase.from(TABLA).delete().eq('id', viaje.id).select()
  if (error) throw error
  if (!data.length) throw new Error('row-level security: no se borró ninguna fila')
  try {
    await borrarArchivos(viaje.fotos)
    return true
  } catch {
    return false
  }
}

// ---- Vista pública: solo viajes publicados (la base ya lo exige; el filtro lo hace explícito
// para que el admin, con sesión iniciada, tampoco vea borradores en el sitio público).
export async function listarPublicados() {
  const { data, error } = await supabase.from(TABLA).select('*').eq('publicado', true)
  if (error) throw error
  return data
}

export async function obtenerPublicado(id) {
  const { data, error } = await supabase
    .from(TABLA)
    .select('*')
    .eq('id', id)
    .eq('publicado', true)
    .maybeSingle()
  if (error && error.code !== '22P02') throw error // 22P02: el id no es un UUID válido
  return data ?? null
}
