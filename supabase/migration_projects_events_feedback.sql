-- Run this once in the Supabase SQL editor to add the new public content
-- features (Ongoing projects, Upcoming events, Feedback forms, Photo gallery) to
-- an existing database that already has the rest of supabase/schema.sql applied.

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

alter table public.projects               enable row level security;
alter table public.fellowship_events      enable row level security;
alter table public.feedback_forms         enable row level security;
alter table public.feedback_responses     enable row level security;
alter table public.gallery_photos         enable row level security;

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

-- Data API grants — RLS above still applies on top of these.
grant select, insert, update, delete on public.projects               to authenticated;
grant select, insert, update, delete on public.fellowship_events      to authenticated;
grant select, insert, delete         on public.feedback_forms         to authenticated;
grant select, insert, delete         on public.feedback_responses     to authenticated;
grant select, insert, delete         on public.gallery_photos         to authenticated;

grant usage on schema public to anon;
grant select on public.projects           to anon;
grant select on public.fellowship_events  to anon;
grant select on public.feedback_forms     to anon;
grant insert on public.feedback_responses to anon;
grant select on public.gallery_photos     to anon;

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
