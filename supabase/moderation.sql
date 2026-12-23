-- Petmivra: moderator-only review policies.
-- Run in Supabase SQL Editor (Database mode) ONCE after community.sql.
-- Safe to re-run: policies are replaced, no existing posts are deleted.
-- Do not put personal email addresses in this public migration.
create table if not exists public.pet_moderators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.pet_moderators enable row level security;
revoke all on public.pet_moderators from public, anon, authenticated;
grant select on public.pet_moderators to authenticated;
drop policy if exists pet_moderators_self_read on public.pet_moderators;
create policy pet_moderators_self_read on public.pet_moderators
  for select to authenticated
  using (user_id = (select auth.uid()));

-- This function may be called by logged-in users only, and returns whether
-- the CALLER is a moderator. It cannot grant moderator privileges.
create or replace function public.pet_is_moderator()
returns boolean language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.pet_moderators m
    where m.user_id = (select auth.uid())
  );
$$;
revoke all on function public.pet_is_moderator() from public;
-- Anonymous users must be allowed to evaluate the public-read RLS predicate;
-- for auth.uid() = NULL this read-only function returns FALSE.
grant execute on function public.pet_is_moderator() to anon, authenticated;

-- Only status can be updated via the public API; authors and bodies are immutable.
revoke update on public.pet_threads, public.pet_replies from anon, authenticated;
grant update (status) on public.pet_threads, public.pet_replies to authenticated;

drop policy if exists "threads_visible" on public.pet_threads;
create policy "threads_visible" on public.pet_threads
  for select to anon, authenticated
  using (
    status = 'approved'
    or author_id = (select auth.uid())
    or (select public.pet_is_moderator())
  );
drop policy if exists pet_threads_moderator_update on public.pet_threads;
create policy pet_threads_moderator_update on public.pet_threads
  for update to authenticated
  using ((select public.pet_is_moderator()))
  with check ((select public.pet_is_moderator()));

drop policy if exists "replies_visible" on public.pet_replies;
create policy "replies_visible" on public.pet_replies
  for select to anon, authenticated
  using (
    (
      status = 'approved'
      or author_id = (select auth.uid())
      or (select public.pet_is_moderator())
    )
    and exists (
      select 1 from public.pet_threads t where t.id=thread_id
    )
  );
drop policy if exists pet_replies_moderator_update on public.pet_replies;
create policy pet_replies_moderator_update on public.pet_replies
  for update to authenticated
  using ((select public.pet_is_moderator()))
  with check ((select public.pet_is_moderator()));

-- IMPORTANT: bootstrap the first moderator ONLY from the private Supabase
-- SQL editor, not from GitHub or browser JS. Replace YOUR_EMAIL locally:
-- insert into public.pet_moderators (user_id)
-- select id from auth.users where email = 'YOUR_EMAIL'
-- on conflict (user_id) do nothing;
