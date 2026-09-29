-- Run this once in the Supabase SQL editor to add weekday nuggets: short quotes
-- from a sermon, one per day Monday–Friday, rendered as image cards for the
-- WhatsApp group. Additive only: creates one new table, alters nothing else.
-- The `drop policy if exists` lines only touch this file's own policies.

create table if not exists public.nuggets (
  id            uuid primary key default gen_random_uuid(),
  sermon_id     uuid references public.sermons(id) on delete set null,
  share_on      date not null,             -- the day this nugget goes out
  quote         text not null,
  scripture     text,
  speaker       text,                      -- copied from the sermon so the card survives it
  sermon_title  text,
  shared_at     timestamptz,               -- set when an admin shares/downloads it
  created_at    timestamptz not null default now()
);
create index if not exists nuggets_share_on_idx on public.nuggets (share_on);
create index if not exists nuggets_sermon_idx on public.nuggets (sermon_id);

alter table public.nuggets enable row level security;

-- nuggets — any admin can read; coordinator/super_admin can write. No anon
-- access: the card image route reads a single nugget server-side by id.
drop policy if exists "nuggets_select" on public.nuggets;
create policy "nuggets_select" on public.nuggets
  for select to authenticated using (true);
drop policy if exists "nuggets_insert" on public.nuggets;
create policy "nuggets_insert" on public.nuggets
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
drop policy if exists "nuggets_update" on public.nuggets;
create policy "nuggets_update" on public.nuggets
  for update to authenticated
  using (public.my_role() in ('coordinator','super_admin'))
  with check (public.my_role() in ('coordinator','super_admin'));
drop policy if exists "nuggets_delete" on public.nuggets;
create policy "nuggets_delete" on public.nuggets
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

grant select, insert, update, delete on public.nuggets to authenticated;
