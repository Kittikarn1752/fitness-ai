-- Slice S8 · Rep Battle scores + leaderboards (Docs/ARCHITECTURE.md §4, §8)
-- Scores are SELF-REPORTED (tap counting) until camera verification exists: `verified` is always false here.
-- Users read/insert only their own rows. Leaderboards are SECURITY DEFINER functions that return
-- display name + score only, and only for users who opted in (profiles.show_on_leaderboard).

create table if not exists public.rep_battles (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  exercise_id text not null references public.exercises (id),
  duration_s  smallint not null check (duration_s in (30, 60, 90)),
  reps        smallint not null check (reps >= 0 and reps <= duration_s * 2), -- > 2 reps/s is not plausible
  local_date  date not null,
  verified    boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists rep_battles_board_idx on public.rep_battles (exercise_id, duration_s, reps desc);
create index if not exists rep_battles_user_idx on public.rep_battles (user_id, created_at desc);

alter table public.rep_battles enable row level security;
alter table public.rep_battles force row level security;
drop policy if exists "rep_battles: owner can read" on public.rep_battles;
create policy "rep_battles: owner can read" on public.rep_battles for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "rep_battles: owner can add" on public.rep_battles;
create policy "rep_battles: owner can add" on public.rep_battles for insert to authenticated
  with check (user_id = (select auth.uid()) and verified = false);
revoke all on public.rep_battles from anon;
revoke update, delete on public.rep_battles from authenticated;

-- Server-controlled fields + a simple pace limit: one battle per its own duration.
create or replace function public.rep_battle_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.created_at := now();
  new.verified := false;
  if new.local_date < (now() at time zone 'utc')::date - 1 or new.local_date > (now() at time zone 'utc')::date + 1 then
    raise exception 'invalid local_date' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.rep_battles b
    where b.user_id = new.user_id and b.created_at > now() - make_interval(secs => new.duration_s)
  ) then
    raise exception 'too soon' using errcode = 'P0001', hint = 'rate_limited';
  end if;
  return new;
end $$;
drop trigger if exists rep_battle_guard on public.rep_battles;
create trigger rep_battle_guard before insert on public.rep_battles for each row execute function public.rep_battle_guard();
revoke execute on function public.rep_battle_guard() from public, anon, authenticated;

-- Rep Battle board: best reps per opted-in user for one move + duration. Top 20, plus the caller's own row.
create or replace function public.battle_leaderboard(p_exercise text, p_duration smallint, p_since date default null)
returns table (rank bigint, display_name text, best smallint, is_me boolean)
language sql stable security definer set search_path = '' as $$
  with per_user as (
    select b.user_id, max(b.reps)::smallint as best
    from public.rep_battles b
    join public.profiles p on p.user_id = b.user_id
    where b.exercise_id = p_exercise and b.duration_s = p_duration
      and (p_since is null or b.local_date >= p_since)
      and p.show_on_leaderboard and p.display_name is not null
    group by b.user_id
  ), ranked as (
    select user_id, best, rank() over (order by best desc) as rank from per_user
  )
  select r.rank, p.display_name, r.best, r.user_id = auth.uid()
  from ranked r join public.profiles p on p.user_id = r.user_id
  where auth.uid() is not null and (r.rank <= 20 or r.user_id = auth.uid())
  order by r.rank, p.display_name
  limit 21
$$;

-- Streak board: current streak (lit today or ember from yesterday) per opted-in user, in each user's own timezone.
create or replace function public.streak_leaderboard()
returns table (rank bigint, display_name text, streak integer, is_me boolean)
language sql stable security definer set search_path = '' as $$
  with users as (
    select p.user_id, p.display_name,
      (now() at time zone coalesce((select z.name from pg_catalog.pg_timezone_names z where z.name = p.timezone), 'Asia/Bangkok'))::date as today
    from public.profiles p
    where p.show_on_leaderboard and p.display_name is not null
  ), days as (
    select q.user_id, q.local_date from public.quest_days q join users u on u.user_id = q.user_id
    where q.completed_at is not null and q.local_date <= u.today
  ), islands as (
    select user_id, local_date, local_date - (row_number() over (partition by user_id order by local_date))::int as grp from days
  ), runs as (
    select user_id, max(local_date) as last_day, count(*)::int as len from islands group by user_id, grp
  ), cur as (
    select u.user_id, u.display_name, coalesce(max(r.len) filter (where r.last_day >= u.today - 1), 0) as streak
    from users u left join runs r on r.user_id = u.user_id
    group by u.user_id, u.display_name
  ), ranked as (
    select user_id, display_name, streak, rank() over (order by streak desc) as rank from cur where streak > 0
  )
  select rank, display_name, streak, user_id = auth.uid()
  from ranked
  where auth.uid() is not null and (rank <= 20 or user_id = auth.uid())
  order by rank, display_name
  limit 21
$$;

revoke execute on function public.battle_leaderboard(text, smallint, date) from public, anon;
revoke execute on function public.streak_leaderboard() from public, anon;
grant execute on function public.battle_leaderboard(text, smallint, date) to authenticated;
grant execute on function public.streak_leaderboard() to authenticated;
