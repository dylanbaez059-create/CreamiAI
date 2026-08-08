create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  goal text not null check (goal in ('Cutting', 'Maintenance', 'Muscle gain', 'Bulking', 'Weight loss')),
  weight_lbs numeric,
  macro_targets jsonb not null default '{}',
  premium boolean not null default false,
  premium_expires_at timestamptz,
  premium_source text,
  streak_days integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recipes (
  id text primary key,
  title text not null,
  creator_id uuid references public.profiles(id) on delete set null,
  creator_name text not null,
  image_url text,
  gallery text[] not null default '{}',
  prep_minutes integer not null default 0,
  freeze_hours integer not null default 24,
  spin_cycle text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Advanced')),
  serving_size text not null,
  nutrition jsonb not null,
  ingredients jsonb not null,
  steps text[] not null default '{}',
  tips text[] not null default '{}',
  warnings text[] not null default '{}',
  alternatives text[] not null default '{}',
  tags text[] not null default '{}',
  creaminess_score integer not null default 0,
  sweetness_score integer not null default 0,
  rating numeric not null default 0,
  saves integer not null default 0,
  source_type text not null default 'official',
  moderation_status text not null default 'approved' check (moderation_status in ('draft', 'pending_review', 'approved', 'rejected')),
  source_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_recipes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  recipe_id text not null references public.recipes(id) on delete cascade,
  recipe jsonb,
  offline_enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

create table if not exists public.recipe_comments (
  id uuid primary key default gen_random_uuid(),
  recipe_id text not null references public.recipes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1200),
  created_at timestamptz not null default now()
);

create table if not exists public.recipe_ratings (
  recipe_id text not null references public.recipes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  primary key (recipe_id, user_id)
);

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  content_type text not null check (content_type in ('recipe', 'comment', 'community_post')),
  content_id text not null,
  recipe_id text references public.recipes(id) on delete set null,
  reason text not null check (reason in ('unsafe_recipe', 'incorrect_nutrition', 'allergen_or_medical', 'inappropriate_content', 'spam_or_scam', 'copyright_or_impersonation')),
  note text check (note is null or char_length(note) <= 1000),
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  reviewer_note text check (reviewer_note is null or char_length(reviewer_note) <= 1000),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  creator_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, creator_id),
  check (follower_id <> creator_id)
);

create table if not exists public.fridge_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  amount text,
  expires_on date,
  source text not null default 'manual',
  nutrition jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.grocery_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  aisle text,
  amount text,
  checked boolean not null default false,
  recipe_id text references public.recipes(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  prompt text not null,
  provider text not null,
  recipe jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.subscription_events (
  id text primary key,
  profile_id uuid references public.profiles(id) on delete set null,
  app_user_id text not null,
  event_type text not null,
  entitlement_ids text[] not null default '{}',
  product_id text,
  store text,
  environment text,
  transaction_id text,
  original_transaction_id text,
  event_timestamp timestamptz,
  expiration_at timestamptz,
  premium_active boolean not null default false,
  raw_event jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.recipes enable row level security;
alter table public.saved_recipes enable row level security;
alter table public.recipe_comments enable row level security;
alter table public.recipe_ratings enable row level security;
alter table public.content_reports enable row level security;
alter table public.follows enable row level security;
alter table public.fridge_items enable row level security;
alter table public.grocery_items enable row level security;
alter table public.ai_generations enable row level security;
alter table public.subscription_events enable row level security;

create policy "Profiles are readable" on public.profiles for select using (true);
create policy "Users manage their profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Recipes are readable" on public.recipes for select using (true);
create policy "Authenticated users can publish recipes" on public.recipes for insert with check (auth.uid() = creator_id);
create policy "Creators can update recipes" on public.recipes for update using (auth.uid() = creator_id) with check (auth.uid() = creator_id);

create policy "Users manage saved recipes" on public.saved_recipes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Comments are readable" on public.recipe_comments for select using (true);
create policy "Users manage their comments" on public.recipe_comments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Ratings are readable" on public.recipe_ratings for select using (true);
create policy "Users manage their ratings" on public.recipe_ratings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users create their content reports" on public.content_reports for insert with check (auth.uid() = reporter_id);
create policy "Users read their content reports" on public.content_reports for select using (auth.uid() = reporter_id);
create policy "Users manage follows" on public.follows for all using (auth.uid() = follower_id) with check (auth.uid() = follower_id);
create policy "Users manage fridge items" on public.fridge_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage grocery items" on public.grocery_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage AI history" on public.ai_generations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can read their subscription events" on public.subscription_events for select using (auth.uid() = profile_id);

create index if not exists recipes_tags_idx on public.recipes using gin(tags);
create index if not exists recipes_nutrition_idx on public.recipes using gin(nutrition);
create index if not exists comments_recipe_idx on public.recipe_comments(recipe_id, created_at desc);
create index if not exists content_reports_status_idx on public.content_reports(status, created_at desc);
create index if not exists content_reports_content_idx on public.content_reports(content_type, content_id, created_at desc);
create index if not exists fridge_user_expiry_idx on public.fridge_items(user_id, expires_on);
create index if not exists subscription_events_profile_idx on public.subscription_events(profile_id, created_at desc);
create index if not exists subscription_events_app_user_idx on public.subscription_events(app_user_id, created_at desc);
