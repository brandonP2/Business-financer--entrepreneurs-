-- 0002_rls.sql
-- Row Level Security: cada usuario solo accede a sus propias filas.
-- El predicado usa auth.uid() en Postgres; nunca confiar en filtros de aplicación.

alter table public.profiles            enable row level security;
alter table public.daily_entries       enable row level security;
alter table public.monthly_fixed       enable row level security;
alter table public.assets_liabilities  enable row level security;

-- profiles
drop policy if exists profiles_owner_all on public.profiles;
create policy profiles_owner_all on public.profiles
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- daily_entries
drop policy if exists daily_entries_owner_all on public.daily_entries;
create policy daily_entries_owner_all on public.daily_entries
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- monthly_fixed
drop policy if exists monthly_fixed_owner_all on public.monthly_fixed;
create policy monthly_fixed_owner_all on public.monthly_fixed
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- assets_liabilities
drop policy if exists assets_liabilities_owner_all on public.assets_liabilities;
create policy assets_liabilities_owner_all on public.assets_liabilities
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
