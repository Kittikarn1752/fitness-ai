-- Owner request 2026-11-24: optional gender (male / female / prefer not to say).
-- Stored on the owner-only profiles row (existing RLS applies). It does not change the plan
-- and is never sent to the AI coach. NULL = not answered.
alter table public.profiles add column if not exists gender text
  check (gender in ('male', 'female', 'unspecified'));
