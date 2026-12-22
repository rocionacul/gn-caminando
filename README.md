# Cuaderno de viajes

Blog de viajes con mapa interactivo. React + Vite, Leaflet (OpenStreetMap) y Supabase.

## Desarrollo
```bash
cp .env.example .env.local   # completar con la URL y la clave publishable de Supabase
npm install
npm run dev
```

## Contenido
- Carta de bienvenida: `src/content/carta.js`
- Base de datos: `supabase/schema.sql` (tablas y bucket con prefijo `gn_`)
- Importar viajes desde un archivo: `scripts/importar-viajes.mjs`

## Deploy (Vercel)
1. Subir el repo a GitHub e importarlo en Vercel (detecta Vite solo).
2. Cargar las variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. `vercel.json` ya tiene el rewrite para que `/admin` funcione al recargar.

## Mantener activo Supabase
`.github/workflows/mantener-activo-supabase.yml` lee una fila por día. Requiere los secrets
`SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` en GitHub (Settings > Secrets and variables > Actions).
