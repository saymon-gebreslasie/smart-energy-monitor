-- Run these after schema.sql to confirm everything is in place.

-- 1. The table exists (expect one row).
select table_name from information_schema.tables
where table_schema = 'public' and table_name = 'energy_households';

-- 2. Row level security is on (expect rowsecurity = true).
select tablename, rowsecurity from pg_tables
where schemaname = 'public' and tablename = 'energy_households';

-- 3. The four rules exist (expect select, insert, update, delete).
select policyname, cmd from pg_policies
where schemaname = 'public' and tablename = 'energy_households'
order by cmd;

-- 4. Optional, for the owner: who has signed up and how much they have saved.
-- The SQL editor runs with full access, so this works there but never from the app.
select u.email,
       u.created_at as signed_up,
       h.updated_at as last_saved,
       jsonb_array_length(coalesce(h.data -> 'appliances', '[]'::jsonb)) as appliances
from auth.users u
left join public.energy_households h on h.user_id = u.id
order by u.created_at desc;
