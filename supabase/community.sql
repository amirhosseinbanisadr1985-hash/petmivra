-- Petmivra Community: ejecutar una sola vez en Supabase SQL Editor.
-- Este esquema conserva TODAS las publicaciones nuevas en estado pending
-- hasta revisión manual. No expone datos de correo ni perfiles.
create extension if not exists pgcrypto;
create table if not exists public.pet_threads (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references auth.users(id) on delete cascade,
 category text not null check(category in ('gatos','perros','alimentacion','salud','viajes','productos','general')),
 title text not null check(char_length(title) between 10 and 150),
 body text not null check(char_length(body) between 20 and 4000),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create table if not exists public.pet_replies (
 id uuid primary key default gen_random_uuid(),
 thread_id uuid not null references public.pet_threads(id) on delete cascade,
 author_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(char_length(body) between 5 and 2000),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create index if not exists pet_threads_recent_idx on public.pet_threads (created_at desc);
create index if not exists pet_replies_thread_idx on public.pet_replies (thread_id,created_at);
create index if not exists pet_threads_author_idx on public.pet_threads(author_id);
create index if not exists pet_replies_author_idx on public.pet_replies(author_id);
alter table public.pet_threads enable row level security;
alter table public.pet_replies enable row level security;
-- Defense in depth: no direct UPDATE, DELETE and no permissions on private auth tables.
revoke all on public.pet_threads,public.pet_replies from anon,authenticated;
grant select on public.pet_threads,public.pet_replies to anon,authenticated;
grant insert (author_id,category,title,body) on public.pet_threads to authenticated;
grant insert (thread_id,author_id,body) on public.pet_replies to authenticated;
drop policy if exists "threads_visible" on public.pet_threads;
create policy "threads_visible" on public.pet_threads for select to anon, authenticated
using (status='approved' or author_id=(select auth.uid()));
drop policy if exists "threads_submit_pending" on public.pet_threads;
create policy "threads_submit_pending" on public.pet_threads for insert to authenticated
with check (author_id=(select auth.uid()) and status='pending');
drop policy if exists "replies_visible" on public.pet_replies;
create policy "replies_visible" on public.pet_replies for select to anon, authenticated
using (
 (status='approved' or author_id=(select auth.uid()))
 and exists(select 1 from public.pet_threads t where t.id=thread_id)
);
drop policy if exists "replies_submit_pending" on public.pet_replies;
create policy "replies_submit_pending" on public.pet_replies for insert to authenticated
with check (
 author_id=(select auth.uid()) and status='pending'
 and exists(select 1 from public.pet_threads t where t.id=thread_id and t.status='approved')
);
-- Moderación: desde Supabase Table Editor, admin con acceso al dashboard.
-- Revisar texto y cambiar status de pending a approved o rejected.
-- El cliente público NUNCA recibe role service_role ni claves secretas.
