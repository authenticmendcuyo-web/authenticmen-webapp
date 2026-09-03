-- ── prayer_requests: public prayer & testimony submissions ─────────────────────
-- Same security shape as feedback_responses: anon can insert only, no public
-- read, only signed-in admins (coordinator+) can delete.

create table if not exists public.prayer_requests (
  id              uuid primary key default gen_random_uuid(),
  type            text not null default 'prayer' check (type in ('prayer','testimony')),
  full_name       text not null,
  email           text,
  phone           text,
  branch          text,           -- one of the 8 DC Akwa Ibom assemblies, optional
  message         text not null,
  share_testimony boolean not null default false, -- only meaningful when type = 'testimony'
  created_at      timestamptz not null default now()
);
create index if not exists prayer_requests_created_idx on public.prayer_requests (created_at desc);

alter table public.prayer_requests enable row level security;

create policy "prayer_requests_insert_anon" on public.prayer_requests
  for insert to anon with check (true);
create policy "prayer_requests_insert_auth" on public.prayer_requests
  for insert to authenticated with check (true);
create policy "prayer_requests_select" on public.prayer_requests
  for select to authenticated using (true);
create policy "prayer_requests_delete" on public.prayer_requests
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

grant usage on schema public to anon;
grant insert on public.prayer_requests to anon;
grant select, insert, delete on public.prayer_requests to authenticated;
