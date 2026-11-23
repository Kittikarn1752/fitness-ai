-- Slice S1 · profiles with Row Level Security (Docs/ARCHITECTURE.md §4)
-- Apply in Supabase → SQL Editor (or `supabase db push`). Safe to re-run.

create table if not exists public.profiles (
  user_id            uuid primary key references auth.users (id) on delete cascade,
  display_name       text check (char_length(display_name) <= 20),
  locale             text not null default 'th' check (locale in ('th', 'en')),
  theme              text not null default 'obsidian' check (theme in ('obsidian', 'wellness', 'neon')),
  age                smallint check (age between 13 and 100),          -- app is 13+; AI coach needs 18+
  goal               text check (goal in ('lose', 'build', 'maintain')),
  experience         text check (experience in ('new', 'some', 'regular')),
  pushup_baseline    text check (pushup_baseline in ('0', '1-5', '6-15', '16+', 'unsure')),
  frequency          smallint check (frequency between 1 and 7),
  week_start         text not null default 'mon' check (week_start in ('mon', 'sun')),
  timezone           text not null default 'Asia/Bangkok',
  show_on_leaderboard boolean not null default false,               -- opt-in
  onboarded_at       timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

drop policy if exists "profiles: owner can read" on public.profiles;
drop policy if exists "profiles: owner can insert" on public.profiles;
drop policy if exists "profiles: owner can update" on public.profiles;
drop policy if exists "profiles: owner can delete" on public.profiles;

create policy "profiles: owner can read"   on public.profiles for select to authenticated using (user_id = (select auth.uid()));
create policy "profiles: owner can insert" on public.profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy "profiles: owner can update" on public.profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "profiles: owner can delete" on public.profiles for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.profiles from anon;

-- keep updated_at fresh
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- create an empty profile row when a user signs up (no personal data copied from Google)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- trigger-only function: nobody may call it through the API (Supabase advisor 0028/0029)
revoke execute on function public.handle_new_user() from public, anon, authenticated;
