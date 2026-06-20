-- Run this once in the Supabase SQL editor — adds the cover-image field to
-- projects and fellowship_events. Safe to re-run (add column if not exists).

alter table public.projects          add column if not exists image_url text;
alter table public.fellowship_events add column if not exists image_url text;
