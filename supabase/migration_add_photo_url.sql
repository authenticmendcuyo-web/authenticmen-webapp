-- Add photo_url column to members table
alter table public.members add column if not exists photo_url text;

-- Create a public 'member-photos' storage bucket for self-registration photos.
-- Run this in the Supabase Storage dashboard or via CLI if the bucket doesn't exist:
--
--   insert into storage.buckets (id, name, public)
--   values ('member-photos', 'member-photos', true)
--   on conflict (id) do nothing;
--
-- No RLS storage policies needed for public read since the bucket is public.
-- Uploads are done server-side with the service-role key (bypasses policies).
