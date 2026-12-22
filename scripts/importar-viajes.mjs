// Importa los viajes de scripts/viajes-pdf.json a la tabla gn_viajes.
//
// Uso (desde la raíz del proyecto):
//   node scripts/importar-viajes.mjs --dry-run        -> solo muestra qué haría, no necesita login
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/importar-viajes.mjs
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/importar-viajes.mjs --publicar
//
// - Entra con el usuario admin (email y contraseña), así que valen las mismas reglas de
//   seguridad que en el panel. NO usa la clave secret / service_role.
// - Por defecto carga todo como BORRADOR (publicado = false). Con --publicar, publicado.
// - Se puede correr más de una vez: salta los viajes que ya existen (mismo título, fecha y ciudad).
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const dryRun = process.argv.includes('--dry-run')
const publicar = process.argv.includes('--publicar')

try {
  process.loadEnvFile('.env.local')
} catch {
  /* si no existe, usamos las variables del entorno */
}

const viajes = JSON.parse(readFileSync(new URL('./viajes-pdf.json', import.meta.url), 'utf8'))

// Validaciones que repiten las de la base, para fallar antes y con un mensaje claro.
for (const [i, v] of viajes.entries()) {
  const n = `#${i + 1} (${v.fecha} ${v.ciudad})`
  if (!v.titulo || !v.ciudad || !v.pais) throw new Error(`${n}: falta título, ciudad o país`)
  if (v.tipo === 'visitado' && !v.fecha) throw new Error(`${n}: un visitado necesita fecha`)
  if (!(v.lat >= -90 && v.lat <= 90 && v.lng >= -180 && v.lng <= 180))
    throw new Error(`${n}: coordenadas inválidas`)
}

const estado = publicar ? 'PUBLICADO' : 'BORRADOR'
console.log(`${viajes.length} viajes a importar como ${estado}.`)

if (dryRun) {
  for (const v of viajes) console.log(`  ${v.fecha}  ${v.ciudad.padEnd(24)} ${v.titulo}`)
  const paises = new Set(viajes.map((v) => v.pais))
  const ciudades = new Set(viajes.map((v) => v.ciudad))
  console.log(`\nContadores resultantes: ${paises.size} países, ${ciudades.size} ciudades.`)
  console.log('Modo de prueba: no se escribió nada.')
  process.exit(0)
}

const { ADMIN_EMAIL, ADMIN_PASSWORD, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY } = process.env
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Faltan ADMIN_EMAIL y ADMIN_PASSWORD (el usuario admin del blog).')
  process.exit(1)
}
if (!VITE_SUPABASE_URL || !VITE_SUPABASE_PUBLISHABLE_KEY) {
  console.error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY (.env.local).')
  process.exit(1)
}

const supabase = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, {
  db: { schema: 'public' },
  auth: { persistSession: false },
})

const { error: errLogin } = await supabase.auth.signInWithPassword({
  email: ADMIN_EMAIL,
  password: ADMIN_PASSWORD,
})
if (errLogin) {
  console.error('No se pudo ingresar:', errLogin.message)
  process.exit(1)
}
const { data: esAdmin } = await supabase.rpc('gn_es_admin')
if (esAdmin !== true) {
  console.error('Ese usuario no está en gn_admins.')
  process.exit(1)
}

const { data: existentes, error: errLeer } = await supabase
  .from('gn_viajes')
  .select('titulo, fecha, ciudad')
if (errLeer) {
  console.error('No se pudo leer la tabla:', errLeer.message)
  process.exit(1)
}
const yaEsta = new Set(existentes.map((e) => `${e.fecha}|${e.ciudad}|${e.titulo}`))
const nuevos = viajes.filter((v) => !yaEsta.has(`${v.fecha}|${v.ciudad}|${v.titulo}`))
console.log(`${viajes.length - nuevos.length} ya existían (se saltean). Se cargan ${nuevos.length}.`)

if (nuevos.length) {
  const { error } = await supabase
    .from('gn_viajes')
    .insert(nuevos.map((v) => ({ ...v, publicado: publicar })))
  if (error) {
    // Es un solo insert: si falla, no se carga ninguno.
    console.error('No se cargó nada. Error:', error.message)
    process.exit(1)
  }
}
console.log(`Listo. Cargados ${nuevos.length} viajes como ${estado}.`)
await supabase.auth.signOut()
