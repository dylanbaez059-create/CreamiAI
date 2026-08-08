drop policy if exists "Profiles are readable" on public.profiles;
drop policy if exists "Users manage their profile" on public.profiles;

create policy "Users read their own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users create their own free profile"
on public.profiles for insert
with check (
  auth.uid() = id
  and premium = false
  and premium_expires_at is null
  and premium_source is null
);

create policy "Users update their own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

revoke update on public.profiles from authenticated;
grant update (display_name, goal, weight_lbs, macro_targets, updated_at) on public.profiles to authenticated;

revoke insert on public.profiles from authenticated;
grant insert (id, display_name, goal, weight_lbs, macro_targets, premium, premium_expires_at, premium_source, streak_days) on public.profiles to authenticated;
