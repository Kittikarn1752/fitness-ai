-- Slice S3 · exercise catalog (Docs/ARCHITECTURE.md §4)
-- Read-only for signed-in users; only migrations/seed (owner) can write.
-- Only moves that have animation frames in flow-exercise-dataset (DECISIONS.md 2026-11-23).

create table if not exists public.exercises (
  id                text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  flow_id           text not null check (flow_id ~ '^[0-9]{4}$'),
  name_th           text not null,
  name_en           text not null,
  groups            text[] not null,
  primary_muscles   text[] not null,
  secondary_muscles text[] not null default '{}',
  equipment         text[] not null,
  level             smallint not null check (level between 1 and 3),
  sets              smallint not null check (sets between 1 and 10),
  reps              smallint check (reps between 1 and 100),          -- null = timed hold
  hold_sec          smallint check (hold_sec between 5 and 600),
  per_side          boolean not null default false,
  rest_sec          smallint not null check (rest_sec between 0 and 600),
  content           jsonb not null,                                   -- cue, steps, mistakes, safety, easier, harder (TH/EN)
  source            text,                                             -- credible source, once verified
  review_status     text not null default 'pending' check (review_status in ('pending', 'approved')),
  sort_order        smallint not null default 0,
  updated_at        timestamptz not null default now(),
  check (reps is not null or hold_sec is not null)
);

alter table public.exercises enable row level security;
alter table public.exercises force row level security;

drop policy if exists "exercises: signed-in users can read" on public.exercises;
create policy "exercises: signed-in users can read" on public.exercises for select to authenticated using (true);
-- no insert/update/delete policies: writes only via migrations/seed

revoke all on public.exercises from anon;

drop trigger if exists exercises_touch on public.exercises;
create trigger exercises_touch before update on public.exercises
  for each row execute function public.touch_updated_at();
