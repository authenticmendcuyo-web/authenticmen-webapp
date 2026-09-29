-- Run this once in the Supabase SQL editor to add the Sermons feature (pastor's
-- audio message → transcript → AI summary draft → published teaching) to an
-- existing database. Additive only: creates one new table and one new private
-- storage bucket — no existing table is altered. The `drop policy if exists` lines only
-- touch this file's own policies, so the file is safe to re-run.

-- ── sermons: uploaded audio messages and their transcripts. Admin-only. ────────
create table if not exists public.sermons (
  id                 uuid primary key default gen_random_uuid(),
  title              text not null,
  preached_on        date not null,
  speaker            text,
  audio_path         text,                   -- object path in the private 'sermon-audio' bucket; null once deleted after publishing
  audio_name         text,                   -- original file name, for display
  audio_size         bigint,
  status             text not null default 'uploaded'
                     check (status in ('uploaded','transcribing','transcribed','failed')),
  transcript_job_id  text,                   -- AssemblyAI transcript id
  transcript         text,
  duration_seconds   integer,
  error              text,
  summary_draft      text,                   -- AI draft (markdown), edited before publishing
  suggested_title    text,                   -- AI-suggested title, offered to the admin
  scriptures         text[] not null default '{}',
  teaching_id        uuid references public.teachings(id) on delete set null,
  created_by         uuid references auth.users(id) on delete set null default auth.uid(),
  created_at         timestamptz not null default now()
);
create index if not exists sermons_preached_on_idx on public.sermons (preached_on desc);

alter table public.sermons enable row level security;

-- sermons — any admin can read; only coordinator/super_admin can write. No anon access.
drop policy if exists "sermons_select" on public.sermons;
create policy "sermons_select" on public.sermons
  for select to authenticated using (true);
drop policy if exists "sermons_insert" on public.sermons;
create policy "sermons_insert" on public.sermons
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
drop policy if exists "sermons_update" on public.sermons;
create policy "sermons_update" on public.sermons
  for update to authenticated
  using (public.my_role() in ('coordinator','super_admin'))
  with check (public.my_role() in ('coordinator','super_admin'));
drop policy if exists "sermons_delete" on public.sermons;
create policy "sermons_delete" on public.sermons
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

grant select, insert, update, delete on public.sermons to authenticated;

-- ── 'sermon-audio' storage bucket — PRIVATE. Admins play audio via signed URLs;
-- the transcription service gets a short-lived signed URL from the server.
insert into storage.buckets (id, name, public, allowed_mime_types)
values ('sermon-audio', 'sermon-audio', false, array['audio/*', 'video/mp4', 'video/ogg', 'application/ogg'])
on conflict (id) do nothing;

drop policy if exists "sermon_audio_select" on storage.objects;
create policy "sermon_audio_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'sermon-audio');
drop policy if exists "sermon_audio_insert" on storage.objects;
create policy "sermon_audio_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'sermon-audio' and public.my_role() in ('coordinator','super_admin'));
drop policy if exists "sermon_audio_delete" on storage.objects;
create policy "sermon_audio_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'sermon-audio' and public.my_role() in ('coordinator','super_admin'));

