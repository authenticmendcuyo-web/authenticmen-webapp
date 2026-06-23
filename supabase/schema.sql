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
  trainings       text[] not null default '{}',  -- subset of: DCA, DLI, Encounter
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

-- ── projects: ongoing fellowship projects, shown publicly on the landing page. ──
create table if not exists public.projects (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  description  text not null,
  status       text not null default 'planning' check (status in ('planning','in_progress','completed')),
  target_date  date,
  image_url    text,
  created_at   timestamptz not null default now()
);

-- ── fellowship_events: upcoming gatherings, shown publicly on the landing page. ──
create table if not exists public.fellowship_events (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  description  text,
  date         date not null,
  time         text,
  location     text,
  image_url    text,
  created_at   timestamptz not null default now()
);
create index if not exists fellowship_events_date_idx on public.fellowship_events (date);

-- ── feedback_forms: admin-created, titled forms with a shareable public link. ──
create table if not exists public.feedback_forms (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  meeting_date date,                                     -- date of the meeting being reviewed
  created_at   timestamptz not null default now()
);

-- ── feedback_responses: public submissions, grouped under their form. ──────────
create table if not exists public.feedback_responses (
  id           uuid primary key default gen_random_uuid(),
  form_id      uuid not null references public.feedback_forms(id) on delete cascade,
  name         text,
  rating       int check (rating between 1 and 5),       -- overall 1–5 rating of the meeting
  message      text not null,
  created_at   timestamptz not null default now()
);
create index if not exists feedback_responses_form_idx on public.feedback_responses (form_id);

-- ── gallery_photos: the public photo gallery, backed by Storage. ───────────────
create table if not exists public.gallery_photos (
  id           uuid primary key default gen_random_uuid(),
  url          text not null,
  path         text,        -- storage object path within the 'gallery' bucket; null for seeded/legacy photos
  alt          text not null default 'Authentic Men fellowship photo',
  created_at   timestamptz not null default now()
);

-- ── Row Level Security ──────────────────────────────────────────────────────────

alter table public.members               enable row level security;
alter table public.profiles               enable row level security;
alter table public.app_settings           enable row level security;
alter table public.contribution_events    enable row level security;
alter table public.contributions          enable row level security;
alter table public.attendance_sessions    enable row level security;
alter table public.attendance_records     enable row level security;
alter table public.projects               enable row level security;
alter table public.fellowship_events      enable row level security;
alter table public.feedback_forms         enable row level security;
alter table public.feedback_responses     enable row level security;
alter table public.gallery_photos         enable row level security;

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

-- projects — public (anon) can read; only coordinator/super_admin can write
create policy "projects_select" on public.projects
  for select to anon, authenticated using (true);
create policy "projects_insert" on public.projects
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "projects_update" on public.projects
  for update to authenticated
  using (public.my_role() in ('coordinator','super_admin'))
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "projects_delete" on public.projects
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

-- fellowship_events — public (anon) can read; only coordinator/super_admin can write
create policy "fellowship_events_select" on public.fellowship_events
  for select to anon, authenticated using (true);
create policy "fellowship_events_insert" on public.fellowship_events
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "fellowship_events_update" on public.fellowship_events
  for update to authenticated
  using (public.my_role() in ('coordinator','super_admin'))
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "fellowship_events_delete" on public.fellowship_events
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

-- feedback_forms — public (anon) can read titles (needed by the share link page);
-- only coordinator/super_admin can create/delete forms
create policy "feedback_forms_select" on public.feedback_forms
  for select to anon, authenticated using (true);
create policy "feedback_forms_insert" on public.feedback_forms
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "feedback_forms_delete" on public.feedback_forms
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

-- feedback_responses — anyone with the link can submit (anon insert only, no anon read);
-- any signed-in admin can read responses; only coordinator/super_admin can delete
create policy "feedback_responses_insert_anon" on public.feedback_responses
  for insert to anon with check (true);
-- signed-in admins can submit too (e.g. testing the form while logged in)
create policy "feedback_responses_insert_auth" on public.feedback_responses
  for insert to authenticated with check (true);
create policy "feedback_responses_select" on public.feedback_responses
  for select to authenticated using (true);
create policy "feedback_responses_delete" on public.feedback_responses
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

-- gallery_photos — public (anon) can read; only coordinator/super_admin can write
create policy "gallery_photos_select" on public.gallery_photos
  for select to anon, authenticated using (true);
create policy "gallery_photos_insert" on public.gallery_photos
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
create policy "gallery_photos_delete" on public.gallery_photos
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

-- 'gallery' storage bucket — public read; only coordinator/super_admin can upload/delete
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do nothing;

create policy "gallery_storage_select" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'gallery');
create policy "gallery_storage_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'gallery' and public.my_role() in ('coordinator','super_admin'));
create policy "gallery_storage_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'gallery' and public.my_role() in ('coordinator','super_admin'));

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
grant select, insert, update, delete on public.projects               to authenticated;
grant select, insert, update, delete on public.fellowship_events      to authenticated;
grant select, insert, delete         on public.feedback_forms         to authenticated;
grant select, insert, delete         on public.feedback_responses     to authenticated;
grant select, insert, delete         on public.gallery_photos         to authenticated;
grant execute on function public.my_role() to authenticated;
-- No grants to anon on member/contribution/attendance data: that stays private.
-- projects, fellowship_events, and gallery_photos ARE public content (shown on the
-- landing page / gallery), and feedback_forms/feedback_responses power the public
-- feedback-link feature, so anon gets the narrow access below — RLS above still
-- blocks anything wider.
grant usage on schema public to anon;
grant select on public.projects          to anon;
grant select on public.fellowship_events to anon;
grant select on public.feedback_forms    to anon;
grant insert on public.feedback_responses to anon;
grant select on public.gallery_photos    to anon;

-- One-time seed: carry over the photos already on the landing page so the public
-- gallery isn't empty after migrating. Safe to re-run — only inserts if empty.
insert into public.gallery_photos (url, alt)
select * from (values
  ('/authentic2.jpg',      'Authentic Men in worship, hands raised'),
  ('/authenticmen10.jpeg', 'Brothers leading worship on stage'),
  ('/authentic6.jpg',      'A brother in prayer'),
  ('/authentic3.jpg',      'A brother seated during a service'),
  ('/authentic5.jpg',      'A brother smiling at a fellowship gathering'),
  ('/authenticmen7.jpg',   'Portrait of a brother in fellowship'),
  ('/authenticmen11.jpeg', 'Brothers gathered outdoors for fellowship'),
  ('/authenticmen12.jpeg', 'Brothers in fellowship activities outdoors'),
  ('/authentic1.jpg',      'Brothers gathered together for fellowship'),
  ('/authentic4.jpg',      'Brothers in fellowship discussion'),
  ('/authentic9.jpg',      'Authentic Men gathered together in fellowship'),
  ('/authenticmen8.jpg',   'A brother in fellowship'),
  ('/authenticmen15.jpg',  'Brothers in fellowship together')
) as seed(url, alt)
where not exists (select 1 from public.gallery_photos);

alter publication supabase_realtime add table public.members;

-- BOOTSTRAP after first signup:
--   update public.profiles set role = 'super_admin' where email = 'you@example.com';
