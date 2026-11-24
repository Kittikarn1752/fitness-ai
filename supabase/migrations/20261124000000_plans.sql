-- Slice S4 · weekly plans (Docs/ARCHITECTURE.md §4–5)
-- One plan per user per week. Days hold an ordered list of catalog exercise ids
-- (a separate plan_items table is deferred until per-item prescriptions are needed).

create table if not exists public.plans (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  week_start_date date not null,
  engine_version  text not null,
  created_at      timestamptz not null default now(),
  unique (user_id, week_start_date)
);

create table if not exists public.plan_days (
  id           uuid primary key default gen_random_uuid(),
  plan_id      uuid not null references public.plans (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  dow          smallint not null check (dow between 0 and 6),            -- 0 = Monday
  kind         text not null check (kind in ('workout', 'mobility', 'rest')),
  title_th     text not null,
  title_en     text not null,
  focus        text[] not null default '{}',
  minutes      smallint not null default 0 check (minutes between 0 and 180),
  exercise_ids text[] not null default '{}' check (cardinality(exercise_ids) <= 10),
  edited       boolean not null default false,
  updated_at   timestamptz not null default now(),
  unique (plan_id, dow)
);

create index if not exists plan_days_user_idx on public.plan_days (user_id);

do $$
declare t text;
begin
  foreach t in array array['plans','plan_days'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('drop policy if exists "%s: owner only" on public.%I', t, t);
    execute format('create policy "%s: owner only" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t, t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

-- a day must belong to a plan of the same user
create or replace function public.plan_day_owner_matches() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.plans p where p.id = new.plan_id and p.user_id = new.user_id) then
    raise exception 'plan_day user mismatch' using errcode = '42501';
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists plan_days_owner on public.plan_days;
create trigger plan_days_owner before insert or update on public.plan_days
  for each row execute function public.plan_day_owner_matches();

-- engine inputs fingerprint: an unedited plan is regenerated when goal/schedule/equipment/limitations change
alter table public.plans add column if not exists inputs_hash text not null default '';
