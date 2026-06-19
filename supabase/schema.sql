create extension if not exists "pgcrypto";

-- ── members: the register. Registrants are NOT auth users. ─────────────────────
create table if not exists public.members (
  id              uuid primary key default gen_random_uuid(),
  full_name       text not null,
  phone           text not null,
  email           text,
  dob             date,
  marital_status  text not null default 'Single',
  anniversary     date,
  area            text,
  occupation      text,
  business_name      text,
  business_services  text,
  department      text,
  status          text not null default 'New',   -- New | Active | Visitor | Inactive
  date_joined     date not null default current_date,
  notes           text,
  source          text not null default 'self',  -- 'self' | 'admin'
  created_at      timestamptz not null default now()
);
create index if not exists members_status_idx on public.members (status);
create index if not exists members_name_idx   on public.members (full_name);

-- ── profiles: one row per ADMIN auth user, carrying their role. ────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  role        text not null default 'viewer'
              check (role in ('super_admin','coordinator','viewer')),
  created_at  timestamptz not null default now()
);

-- Auto-create a 'viewer' profile on signup; a super_admin promotes later.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- Caller's role; security definer so it can read profiles under RLS.
create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ── app_settings: singleton row for app-wide settings (monthly dues amount). ───
create table if not exists public.app_settings (
  id              boolean primary key default true check (id),
  monthly_amount  numeric not null default 1000
);
insert into public.app_settings (id) values (true) on conflict (id) do nothing;

-- ── contribution_events: burial/wedding/other one-off collections. ─────────────
create table if not exists public.contribution_events (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  type        text not null default 'other' check (type in ('burial','wedding','other')),
  date        date not null,
  description text,
  created_at  timestamptz not null default now()
);

-- ── contributions: monthly dues or event contributions, per member. ────────────
create table if not exists public.contributions (
  id          uuid primary key default gen_random_uuid(),
  member_id   uuid not null references public.members(id) on delete cascade,
  type        text not null check (type in ('monthly','event')),
  amount      numeric not null,
  month       text,        -- 'YYYY-MM', set when type = 'monthly'
  event_id    uuid references public.contribution_events(id) on delete cascade,
  notes       text,
  created_at  timestamptz not null default now()
);
create index if not exists contributions_member_idx on public.contributions (member_id);
create index if not exists contributions_month_idx  on public.contributions (month);
create index if not exists contributions_event_idx  on public.contributions (event_id);
create unique index if not exists contributions_member_month_uniq
  on public.contributions (member_id, month) where type = 'monthly';

-- ── attendance_sessions: a dated gathering (e.g. "Sunday Service"). ─────────────
create table if not exists public.attendance_sessions (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  date        date not null,
  created_at  timestamptz not null default now()
);

-- ── attendance_records: a member's status for a given session. ─────────────────
create table if not exists public.attendance_records (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.attendance_sessions(id) on delete cascade,
  member_id   uuid not null references public.members(id) on delete cascade,
  status      text not null check (status in ('present','absent','excused')),
  created_at  timestamptz not null default now(),
  unique (session_id, member_id)
);
create index if not exists attendance_records_session_idx on public.attendance_records (session_id);

-- ── Row Level Security ──────────────────────────────────────────────────────────

alter table public.members               enable row level security;
alter table public.profiles               enable row level security;
alter table public.app_settings           enable row level security;
alter table public.contribution_events    enable row level security;
alter table public.contributions          enable row level security;
alter table public.attendance_sessions    enable row level security;
alter table public.attendance_records     enable row level security;

-- members
create policy "members_select" on public.members
  for select to authenticated using (true);
create policy "members_insert" on public.members
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "members_update" on public.members
  for update to authenticated
  using (public.my_role() in ('coordinator','super_admin'))
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "members_delete" on public.members
  for delete to authenticated
  using (public.my_role() = 'super_admin');

-- profiles
create policy "profiles_select" on public.profiles
  for select to authenticated using (true);
create policy "profiles_update" on public.profiles
  for update to authenticated
  using (public.my_role() = 'super_admin')
  with check (public.my_role() = 'super_admin');

-- app_settings
create policy "app_settings_select" on public.app_settings
  for select to authenticated using (true);
create policy "app_settings_update" on public.app_settings
  for update to authenticated
  using (public.my_role() = 'super_admin')
  with check (public.my_role() = 'super_admin');

-- contribution_events
create policy "contribution_events_select" on public.contribution_events
  for select to authenticated using (true);
create policy "contribution_events_insert" on public.contribution_events
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));

-- contributions
create policy "contributions_select" on public.contributions
  for select to authenticated using (true);
create policy "contributions_insert" on public.contributions
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "contributions_delete" on public.contributions
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

-- attendance_sessions
create policy "attendance_sessions_select" on public.attendance_sessions
  for select to authenticated using (true);
create policy "attendance_sessions_insert" on public.attendance_sessions
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));

-- attendance_records
create policy "attendance_records_select" on public.attendance_records
  for select to authenticated using (true);
create policy "attendance_records_insert" on public.attendance_records
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "attendance_records_update" on public.attendance_records
  for update to authenticated
  using (public.my_role() in ('coordinator','super_admin'))
  with check (public.my_role() in ('coordinator','super_admin'));

-- ── Data API grants (required for projects created after 2026-05-30; harmless otherwise). ──
-- RLS still applies ON TOP of these.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.members               to authenticated;
grant select, update                 on public.profiles               to authenticated;
grant select, update                 on public.app_settings           to authenticated;
grant select, insert                 on public.contribution_events    to authenticated;
grant select, insert, delete         on public.contributions          to authenticated;
grant select, insert                 on public.attendance_sessions    to authenticated;
grant select, insert, update         on public.attendance_records     to authenticated;
grant execute on function public.my_role() to authenticated;
-- No grants to anon: the public has no Data API access. Public sign-ups are written
-- server-side with the service-role key, which bypasses grants and RLS.

alter publication supabase_realtime add table public.members;

-- BOOTSTRAP after first signup:
--   update public.profiles set role = 'super_admin' where email = 'you@example.com';
