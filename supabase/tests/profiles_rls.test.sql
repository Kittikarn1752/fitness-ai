-- pgTAP: user A must never see or change user B's profile.
-- Runs with the Supabase CLI local stack (`supabase test db`, needs Docker).
begin;
select plan(5);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test');

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';

select is((select count(*)::int from public.profiles), 1, 'A sees only one profile');
select is((select user_id from public.profiles), '00000000-0000-0000-0000-00000000000a'::uuid, 'and it is A''s own');

update public.profiles set display_name = 'hacked' where user_id = '00000000-0000-0000-0000-00000000000b';
set local request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select is((select display_name from public.profiles), null, 'B''s profile was not changed by A');

select throws_ok(
  $$ insert into public.profiles (user_id) values ('00000000-0000-0000-0000-00000000000a') $$,
  '42501', null, 'B cannot insert a row for A');

set local role anon;
select throws_ok($$ select count(*) from public.profiles $$, '42501', null, 'anonymous has no access at all');

select * from finish();
rollback;
