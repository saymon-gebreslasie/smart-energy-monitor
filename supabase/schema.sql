-- Smart Energy Monitor: database setup for accounts.
-- Open Supabase > SQL Editor > New query, then run each step below (or the whole file at once).
-- It is safe to run more than once.

-- STEP 1. The table: one row per user, holding their household as JSON.
create table if not exists public.energy_households (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- STEP 2. Turn on row level security, so nobody can read another person's household.
alter table public.energy_households enable row level security;

-- STEP 3. The rules: a signed-in user can only see and change their own row.
drop policy if exists "energy_households_select_own" on public.energy_households;
create policy "energy_households_select_own" on public.energy_households
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "energy_households_insert_own" on public.energy_households;
create policy "energy_households_insert_own" on public.energy_households
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "energy_households_update_own" on public.energy_households;
create policy "energy_households_update_own" on public.energy_households
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "energy_households_delete_own" on public.energy_households;
create policy "energy_households_delete_own" on public.energy_households
  for delete to authenticated using (auth.uid() = user_id);

-- STEP 4. Permissions: signed-in users can use the table, visitors who are not signed in cannot.
grant select, insert, update, delete on public.energy_households to authenticated;
revoke all on public.energy_households from anon;

-- STEP 5 (optional). Keep updated_at correct even if a client forgets to send it.
create or replace function public.energy_households_touch()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists energy_households_touch on public.energy_households;
create trigger energy_households_touch
  before update on public.energy_households
  for each row execute function public.energy_households_touch();
