-- 0001_init.sql
-- Esquema inicial: profiles, daily_entries, monthly_fixed, assets_liabilities.
-- Dinero en centavos (bigint). Fechas como DATE (YYYY-MM-DD) o text YYYY-MM.

-- Extensión pgcrypto para gen_random_uuid() si aún no existe.
create extension if not exists pgcrypto;

-- ========================================
-- profiles
-- ========================================
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  currency text not null default 'GTQ' check (currency in ('GTQ', 'USD', 'EUR')),
  display_name text,
  created_at timestamptz not null default now()
);

-- ========================================
-- daily_entries
-- ========================================
create table if not exists public.daily_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  revenue_cents bigint not null default 0 check (revenue_cents >= 0),
  cogs_cents bigint not null default 0 check (cogs_cents >= 0),
  variable_opex_cents bigint not null default 0 check (variable_opex_cents >= 0),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists daily_entries_user_date_idx
  on public.daily_entries (user_id, date desc);

-- ========================================
-- monthly_fixed
-- ========================================
create table if not exists public.monthly_fixed (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  year_month text not null check (year_month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  fixed_opex_cents bigint not null default 0 check (fixed_opex_cents >= 0),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, year_month)
);

create index if not exists monthly_fixed_user_ym_idx
  on public.monthly_fixed (user_id, year_month);

-- ========================================
-- assets_liabilities
-- ========================================
create table if not exists public.assets_liabilities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  year_month text not null check (year_month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  current_assets_cents bigint not null default 0 check (current_assets_cents >= 0),
  current_liabilities_cents bigint not null default 0 check (current_liabilities_cents >= 0),
  cash_cents bigint not null default 0 check (cash_cents >= 0),
  interest_debt_cents bigint not null default 0 check (interest_debt_cents >= 0),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, year_month)
);

create index if not exists assets_liabilities_user_ym_idx
  on public.assets_liabilities (user_id, year_month);

-- ========================================
-- Trigger genérico de updated_at
-- ========================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists daily_entries_updated_at on public.daily_entries;
create trigger daily_entries_updated_at
  before update on public.daily_entries
  for each row execute function public.set_updated_at();

drop trigger if exists monthly_fixed_updated_at on public.monthly_fixed;
create trigger monthly_fixed_updated_at
  before update on public.monthly_fixed
  for each row execute function public.set_updated_at();

drop trigger if exists assets_liabilities_updated_at on public.assets_liabilities;
create trigger assets_liabilities_updated_at
  before update on public.assets_liabilities
  for each row execute function public.set_updated_at();
