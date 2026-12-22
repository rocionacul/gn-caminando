# Blog de viajes con mapa interactivo

Regalo de Navidad para mi hermano. Tiene que estar publicado y cargado el **24/12/2026**.
Priorizar una versión chica, terminada y linda por sobre sumar funciones.

## Cómo trabajar
- Responder y escribir toda la interfaz en español (Argentina).
- Avanzar por etapas (ver "Etapas"). Al terminar cada una, explicar cómo probarla y esperar mi confirmación.
- No inventar datos personales, viajes ni textos de la carta: usar ejemplos marcados como `[EJEMPLO]`.
- Si falta un dato que cambia el diseño o el modelo de datos, preguntar.

## Stack
- React + Vite (JavaScript), React Router
- Leaflet + react-leaflet, mapas de OpenStreetMap con su atribución visible
- Supabase: Postgres, Auth (email y contraseña), Storage
- Deploy en Vercel (con rewrite de SPA para que `/admin` no dé 404)
- Mobile first

## Vistas

```
/                 pública: carta + mapa + contadores
/viaje/:id        pública: entrada completa + fotos
/admin/login      ingreso
/admin            protegida: listado, alta, edición y borrado
```

### Pública
- Carta de bienvenida en la primera visita (modal), con botón para volver a leerla. Texto en `src/content/carta.js`.
- Mapa con pines: un color para `visitado` y otro para `deseo` ("quiero ir"), con leyenda.
- Si hay varios viajes en la misma ciudad, el pin los lista todos.
- Clic en el pin: popup con título, fecha, portada y "Leer más".
- Entrada: título, ciudad, país, fecha, relato (respetando saltos de línea), galería y botón "Ver álbum completo" (Drive, pestaña nueva) si hay link.
- Contadores de países y ciudades (solo `visitado`).
- Lista de viajes debajo del mapa, ordenada por fecha, como alternativa accesible.

### Admin
- Campos: tipo, fecha (obligatoria solo si es `visitado`), ciudad, país, título, relato, link de Drive, hasta 6 fotos, publicado sí/no.
- Botón "Buscar ubicación": muestra el resultado en un mini mapa para confirmarlo; permitir mover el pin a mano.
- Comprimir cada foto en el navegador antes de subirla (máximo 1600 px de lado, JPEG).
- La primera foto es la portada.
- Confirmar antes de borrar; al borrar un viaje o una foto, borrar también el archivo en Storage.
- Errores visibles y en español; no perder lo escrito si falla el guardado.

## Geocodificación (Nominatim)
Política obligatoria: https://operations.osmfoundation.org/policies/nominatim/
- Máximo 1 consulta por segundo sumando todos los usuarios.
- Solo al apretar el botón. **Prohibido el autocompletado.**
- Identificar la aplicación (el navegador envía el Referer; no suprimirlo).
- Guardar `lat` y `lng` en la base y no volver a consultar salvo que cambien ciudad o país.
- Mostrar la atribución a OpenStreetMap.
- La vista pública nunca llama a Nominatim.

## Base de datos y seguridad
**Prefijo `gn_`:** el proyecto de Supabase se comparte con otras cosas, así que todo lo del schema lleva ese prefijo: tablas `gn_viajes` y `gn_admins`, función `gn_es_admin()`, bucket `gn_fotos` y policies `gn ...`. El SQL de abajo es el original; la versión vigente está en `supabase/schema.sql`. En el código y en el workflow usar siempre los nombres con prefijo.

Generar `supabase/schema.sql` a partir de esto (lo ejecuto en el SQL Editor):

```sql
create table public.viajes (
  id uuid primary key default gen_random_uuid(),
  tipo text not null default 'visitado' check (tipo in ('visitado','deseo')),
  fecha date,
  ciudad text not null,
  pais text not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  titulo text not null,
  relato text not null default '',
  drive_url text check (drive_url is null or drive_url like 'https://drive.google.com/%'),
  fotos text[] not null default '{}' check (cardinality(fotos) <= 6),
  publicado boolean not null default false,
  created_at timestamptz not null default now(),
  check (tipo = 'deseo' or fecha is not null)
);

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create function public.es_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

alter table public.viajes enable row level security;
alter table public.admins enable row level security;

grant select on public.viajes to anon, authenticated;
grant insert, update, delete on public.viajes to authenticated;

create policy "leer publicados" on public.viajes
  for select to anon, authenticated using (publicado);
create policy "admin todo" on public.viajes
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true);

create policy "admin fotos" on storage.objects
  for all to authenticated
  using (bucket_id = 'fotos' and public.es_admin())
  with check (bucket_id = 'fotos' and public.es_admin());
```

Pasos manuales (explicármelos en la etapa 1):
1. Desactivar el registro de usuarios nuevos en Supabase Auth.
2. Crear los usuarios admin desde el panel e insertar su `user_id` en `public.admins`.

Reglas:
- En el frontend solo `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`, en `.env.local` (ignorado por git). Incluir `.env.example`.
- **Nunca** usar la clave `secret` / `service_role` en el proyecto web.
- El bucket es público: cualquiera con la URL de una foto puede verla, aunque el viaje sea borrador.

## Mantener activo Supabase
El plan gratuito pausa proyectos con poca actividad durante una semana.
Crear un workflow de GitHub Actions, diario, que lea una fila de `gn_viajes` por la API REST usando secrets del repositorio.
Avisarme que en repositorios públicos GitHub desactiva los workflows programados tras 60 días sin actividad.

## Estilo
Cuaderno de viajero: fondo tipo papel, tipografía manuscrita solo en títulos (texto legible en el resto),
fotos como polaroids, pines personalizados. Buen contraste y botones cómodos para el celular.

## Etapas
1. Proyecto base, `schema.sql`, conexión a Supabase y login admin.
2. Alta, edición y borrado con geocodificación y fotos.
3. Mapa público, entrada de viaje y contadores.
4. Carta, estilo, workflow y deploy.

## Listo cuando
- [ ] Sin sesión no se puede crear, editar ni borrar (probarlo contra la API, no solo desde la interfaz).
- [ ] Sin sesión no se ven los borradores.
- [ ] Un viaje cargado desde el celular aparece en el mapa.
- [ ] La página pública se ve bien en celular y computadora.
- [ ] `npm run build` termina sin errores y `/admin` funciona al recargar en producción.

## Fuera de alcance por ahora
Comentarios, línea de tiempo, filtro por año, recorrido animado.
