-- Slice S5 · workout sessions (Docs/ARCHITECTURE.md §4, UX_SPEC §5)
-- Only sets the user confirmed are stored — reps are never guessed.

create table if not exists public.workout_sessions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  week_start_date date not null,
  dow             smallint not null check (dow between 0 and 6),
  local_date      date not null,                      -- user's local calendar day when started
  status          text not null default 'active' check (status in ('active', 'completed', 'abandoned')),
  elapsed_s       integer not null default 0 check (elapsed_s between 0 and 86400),
  started_at      timestamptz not null default now(),
  ended_at        timestamptz
);
create index if not exists workout_sessions_user_week_idx on public.workout_sessions (user_id, week_start_date);

create table if not exists public.session_sets (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid not null references public.workout_sessions (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  exercise_id  text not null references public.exercises (id),
  set_no       smallint not null check (set_no between 1 and 10),
  reps_target  smallint check (reps_target between 1 and 100),
  hold_sec     smallint check (hold_sec between 1 and 600),
  confirmed_at timestamptz not null default now(),
  unique (session_id, exercise_id, set_no)
);
create index if not exists session_sets_user_idx on public.session_sets (user_id);

do $$
declare t text;
begin
  foreach t in array array['workout_sessions','session_sets'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('drop policy if exists "%s: owner only" on public.%I', t, t);
    execute format('create policy "%s: owner only" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t, t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

-- a set must belong to an ACTIVE session of the same user (no writing into someone else's or a finished session)
create or replace function public.session_set_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (
    select 1 from public.workout_sessions s
    where s.id = new.session_id and s.user_id = new.user_id and s.status = 'active'
  ) then
    raise exception 'session not active or not owned' using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists session_sets_guard on public.session_sets;
create trigger session_sets_guard before insert or update on public.session_sets
  for each row execute function public.session_set_guard();
