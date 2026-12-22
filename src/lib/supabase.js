import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabaseConfigurado = Boolean(url && key)

// Si faltan las variables, creamos un cliente inofensivo para que la app no explote
// y mostramos un aviso claro en pantalla.
export const supabase = createClient(
  url || 'https://no-configurado.invalid',
  key || 'no-configurado',
  // El proyecto de Supabase es compartido y su esquema por defecto es otro:
  // pedimos `public` de forma explícita (donde están las tablas gn_*).
  { db: { schema: 'public' } }
)
