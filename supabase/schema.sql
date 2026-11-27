-- Smart Energy Monitor: one row per user holding their household as JSON.
-- Run this once in the Supabase SQL editor.

create table if not exists public.energy_households (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.energy_households enable row level security;

-- Each signed-in user can only see and change their own row.
create policy "energy_households_select_own" on public.energy_households
  for select using (auth.uid() = user_id);

create policy "energy_households_insert_own" on public.energy_households
  for insert with check (auth.uid() = user_id);

create policy "energy_households_update_own" on public.energy_households
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "energy_households_delete_own" on public.energy_households
  for delete using (auth.uid() = user_id);
