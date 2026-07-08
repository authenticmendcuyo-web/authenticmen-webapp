-- Run this once in the Supabase SQL editor to add the Teachings feature (public,
-- written summaries of the daily Zoom teaching) to an existing database that already
-- has the rest of supabase/schema.sql applied.

-- ── teachings: public written recaps of each day's teaching. ───────────────────
create table if not exists public.teachings (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  teaching_date  date not null,
  speaker        text,
  summary        text not null,
  recording_url  text,
  created_at     timestamptz not null default now()
);
create index if not exists teachings_date_idx on public.teachings (teaching_date desc);

alter table public.teachings enable row level security;

-- teachings — public (anon) can read; only coordinator/super_admin can write
drop policy if exists "teachings_select" on public.teachings;
create policy "teachings_select" on public.teachings
  for select to anon, authenticated using (true);
drop policy if exists "teachings_insert" on public.teachings;
create policy "teachings_insert" on public.teachings
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
drop policy if exists "teachings_update" on public.teachings;
create policy "teachings_update" on public.teachings
  for update to authenticated
  using (public.my_role() in ('coordinator','super_admin'))
  with check (public.my_role() in ('coordinator','super_admin'));
drop policy if exists "teachings_delete" on public.teachings;
create policy "teachings_delete" on public.teachings
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

-- Data API grants — RLS above still applies on top of these.
grant select, insert, update, delete on public.teachings to authenticated;

grant usage on schema public to anon;
grant select on public.teachings to anon;
