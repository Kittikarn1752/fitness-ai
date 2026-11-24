-- Slice S9 · self-service account deletion (Docs/ARCHITECTURE.md §8)
-- Deletes the CALLER's auth user; every user table references auth.users ON DELETE CASCADE,
-- so profile, metrics, limitations, plans, sessions, quests, battles and AI usage go with it.
-- No service_role key is needed in the app. The confirm phrase guards against accidental calls.

create or replace function public.delete_my_account(p_confirm text) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'unauthenticated' using errcode = '42501';
  end if;
  if p_confirm is distinct from 'DELETE' then
    raise exception 'confirmation required' using errcode = '22023';
  end if;
  delete from auth.users where id = uid;
end $$;

revoke execute on function public.delete_my_account(text) from public, anon;
grant execute on function public.delete_my_account(text) to authenticated;
