-- Ejecutar completo en Supabase > SQL Editor (una sola vez).

create table public.gn_viajes (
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

create table public.gn_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create function public.gn_es_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.gn_admins where user_id = (select auth.uid())) $$;

alter table public.gn_viajes enable row level security;
alter table public.gn_admins enable row level security;

grant select on public.gn_viajes to anon, authenticated;
grant insert, update, delete on public.gn_viajes to authenticated;

create policy "gn leer publicados" on public.gn_viajes
  for select to anon, authenticated using (publicado);
create policy "gn admin todo" on public.gn_viajes
  for all to authenticated using (public.gn_es_admin()) with check (public.gn_es_admin());

insert into storage.buckets (id, name, public) values ('gn_fotos', 'gn_fotos', true);

create policy "gn admin fotos" on storage.objects
  for all to authenticated
  using (bucket_id = 'gn_fotos' and public.gn_es_admin())
  with check (bucket_id = 'gn_fotos' and public.gn_es_admin());
