create table if not exists public.recipe_sources (
  id text primary key,
  name text not null,
  collection_url text not null,
  rights_status text not null check (rights_status in ('original', 'partner', 'licensed', 'user_submitted', 'link_only', 'permission_required')),
  allowed_use text not null,
  attribution text,
  active_for_import boolean not null default false,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.recipe_sources enable row level security;
create policy "Recipe sources are readable" on public.recipe_sources for select using (true);

alter table public.recipes add column if not exists recipe_source_id text references public.recipe_sources(id) on delete set null;
alter table public.recipes add column if not exists source_url text;
alter table public.recipes add column if not exists source_attribution text;

insert into public.recipe_sources (id, name, collection_url, rights_status, allowed_use, attribution, active_for_import, reviewed_at)
values (
  'ninja-test-kitchen-creami',
  'Ninja Test Kitchen CREAMi Creations',
  'https://ninjatestkitchen.com/collection/ninja-creami-creations/',
  'permission_required',
  'Link to the official collection only. Do not copy full recipe text, images, or nutrition until a content license or partner agreement is recorded.',
  'Ninja Test Kitchen',
  false,
  '2026-07-19T00:00:00Z'
)
on conflict (id) do update set
  collection_url = excluded.collection_url,
  rights_status = excluded.rights_status,
  allowed_use = excluded.allowed_use,
  active_for_import = excluded.active_for_import,
  reviewed_at = excluded.reviewed_at,
  updated_at = now();
