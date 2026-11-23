-- Slice S2 · onboarding data with Row Level Security (Docs/ARCHITECTURE.md §4, §8)
-- Health-related data lives in separate tables and is only stored with explicit consent.

create table if not exists public.body_metrics (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  height_cm    smallint check (height_cm between 100 and 230),
  weight_kg    numeric(5,1) check (weight_kg between 30 and 250),
  consented_at timestamptz not null,           -- row exists only after explicit consent
  updated_at   timestamptz not null default now()
);

create table if not exists public.limitations (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  codes        text[] not null default '{}' check (codes <@ array['knee','lowerback','shoulder','wrist','other']::text[]),
  note         text check (char_length(note) <= 160),
  consented_at timestamptz not null,
  updated_at   timestamptz not null default now()
);

create table if not exists public.training_prefs (
  user_id        uuid primary key references auth.users (id) on delete cascade,
  equipment      text[] not null default '{}' check (cardinality(equipment) between 1 and 9),
  target_muscles text[] not null default '{}' check (cardinality(target_muscles) between 1 and 7),
  updated_at     timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['body_metrics','limitations','training_prefs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('drop policy if exists "%s: owner only" on public.%I', t, t);
    execute format('create policy "%s: owner only" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t, t);
    execute format('revoke all on public.%I from anon', t);
    execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.touch_updated_at()', t || '_touch', t);
  end loop;
end $$;
