-- Slice S7 · AI coach usage counter (Docs/ARCHITECTURE.md §7)
-- Counts requests only — no message content is ever stored.
-- Users can READ their own row but cannot write it; the only way to change it is
-- bump_ai_usage(), which always increments (so nobody can reset their own limit).

create table if not exists public.ai_usage (
  user_id  uuid not null references auth.users (id) on delete cascade,
  day      date not null,
  requests integer not null default 0 check (requests >= 0),
  primary key (user_id, day)
);

alter table public.ai_usage enable row level security;
alter table public.ai_usage force row level security;
drop policy if exists "ai_usage: owner can read" on public.ai_usage;
create policy "ai_usage: owner can read" on public.ai_usage for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.ai_usage from anon;
revoke insert, update, delete on public.ai_usage from authenticated;

-- Atomically adds one request for the caller on their local day and returns the new count.
create or replace function public.bump_ai_usage(p_day date) returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if auth.uid() is null then
    raise exception 'unauthenticated' using errcode = '42501';
  end if;
  -- the server passes the user's local date; allow only today ± 1 day (timezones)
  if p_day < (now() at time zone 'utc')::date - 1 or p_day > (now() at time zone 'utc')::date + 1 then
    raise exception 'invalid day' using errcode = '22023';
  end if;
  insert into public.ai_usage as u (user_id, day, requests) values (auth.uid(), p_day, 1)
  on conflict (user_id, day) do update set requests = u.requests + 1
  returning requests into n;
  return n;
end $$;

revoke execute on function public.bump_ai_usage(date) from public, anon;
grant execute on function public.bump_ai_usage(date) to authenticated;
