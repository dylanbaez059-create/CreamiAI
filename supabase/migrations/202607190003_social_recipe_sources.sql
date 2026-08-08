create table if not exists public.external_recipe_leads (
  id text primary key,
  platform text not null check (platform in ('TikTok', 'Instagram', 'YouTube', 'Facebook', 'X', 'Reddit', 'Pinterest')),
  title text not null,
  creator_name text not null,
  source_url text not null,
  lead_kind text not null check (lead_kind in ('recipe', 'discovery')),
  rights_status text not null check (rights_status in ('link_only', 'permission_required', 'licensed', 'partner')),
  active_for_import boolean not null default false,
  reviewed_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.external_recipe_leads enable row level security;
create policy "External recipe leads are readable" on public.external_recipe_leads for select using (true);

insert into public.external_recipe_leads (id, platform, title, creator_name, source_url, lead_kind, rights_status, active_for_import, reviewed_at)
values
  ('tiktok-creami-feed', 'TikTok', 'Ninja Creami recipes', 'TikTok creator feed', 'https://www.tiktok.com/channel/ninja-creami-recipes', 'discovery', 'link_only', false, '2026-07-19T00:00:00Z'),
  ('facebook-skinnytaste-vanilla', 'Facebook', 'High-protein vanilla Creami', 'Skinnytaste', 'https://www.facebook.com/GinasSkinnytaste/posts/1232278904930396/', 'recipe', 'permission_required', false, '2026-07-19T00:00:00Z'),
  ('facebook-froyo', 'Facebook', 'Three-ingredient frozen yogurt', 'Lifestyle of a Foodie', 'https://www.facebook.com/Lifestyleofafoodieblog/videos/1761310467842932/', 'recipe', 'permission_required', false, '2026-07-19T00:00:00Z'),
  ('youtube-creami-search', 'YouTube', 'High-protein Creami videos', 'YouTube creator search', 'https://www.youtube.com/results?search_query=ninja+creami+recipe+high+protein', 'discovery', 'link_only', false, '2026-07-19T00:00:00Z'),
  ('instagram-creami-tag', 'Instagram', 'Ninja Creami recipe posts', 'Instagram hashtag', 'https://www.instagram.com/explore/tags/ninjacreamirecipe/', 'discovery', 'link_only', false, '2026-07-19T00:00:00Z'),
  ('x-creami-search', 'X', 'Ninja Creami recipe posts', 'X search', 'https://x.com/search?q=%22Ninja%20Creami%22%20recipe&src=typed_query', 'discovery', 'link_only', false, '2026-07-19T00:00:00Z'),
  ('reddit-creami-search', 'Reddit', 'Community Creami recipes', 'Reddit search', 'https://www.reddit.com/search/?q=ninja%20creami%20recipe', 'discovery', 'link_only', false, '2026-07-19T00:00:00Z'),
  ('pinterest-creami-search', 'Pinterest', 'Creami recipe collections', 'Pinterest search', 'https://www.pinterest.com/search/pins/?q=ninja%20creami%20recipes', 'discovery', 'link_only', false, '2026-07-19T00:00:00Z')
on conflict (id) do update set
  title = excluded.title,
  creator_name = excluded.creator_name,
  source_url = excluded.source_url,
  lead_kind = excluded.lead_kind,
  rights_status = excluded.rights_status,
  active_for_import = excluded.active_for_import,
  reviewed_at = excluded.reviewed_at,
  updated_at = now();
