-- Slice S6 · daily quest & flame (Docs/ARCHITECTURE.md §6)
-- One row per user per LOCAL day (user's IANA timezone). The workout task is derived
-- from completed workout_sessions; walk/stretch are self-reported toggles.
-- completed_at is set only when every task of that day is done (server decides).

create table if not exists public.quest_days (
  user_id      uuid not null references auth.users (id) on delete cascade,
  local_date   date not null,
  walk         boolean not null default false,
  stretch      boolean not null default false,
  completed_at timestamptz,
  updated_at   timestamptz not null default now(),
  primary key (user_id, local_date)
);

alter table public.quest_days enable row level security;
alter table public.quest_days force row level security;
drop policy if exists "quest_days: owner only" on public.quest_days;
create policy "quest_days: owner only" on public.quest_days for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.quest_days from anon;

drop trigger if exists quest_days_touch on public.quest_days;
create trigger quest_days_touch before update on public.quest_days
  for each row execute function public.touch_updated_at();
