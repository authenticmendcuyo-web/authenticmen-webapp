-- Run once after migration_add_nuggets.sql. Adds a library of preacher photos
-- for the nugget cards, so admins can switch or rotate the picture. Additive:
-- one new table and one new nullable column on nuggets. The image files live in
-- the existing public 'gallery' storage bucket. The `drop policy if exists`
-- lines only touch this file's own policies.

create table if not exists public.nugget_photos (
  id          uuid primary key default gen_random_uuid(),
  url         text not null,               -- public URL in the 'gallery' bucket
  label       text,                        -- e.g. "Pastor Emeka — pointing"
  width       integer not null,
  height      integer not null,
  created_at  timestamptz not null default now()
);

alter table public.nugget_photos enable row level security;

drop policy if exists "nugget_photos_select" on public.nugget_photos;
create policy "nugget_photos_select" on public.nugget_photos
  for select to authenticated using (true);
drop policy if exists "nugget_photos_insert" on public.nugget_photos;
create policy "nugget_photos_insert" on public.nugget_photos
  for insert to authenticated
  with check (public.my_role() in ('coordinator','super_admin'));
drop policy if exists "nugget_photos_delete" on public.nugget_photos;
create policy "nugget_photos_delete" on public.nugget_photos
  for delete to authenticated
  using (public.my_role() in ('coordinator','super_admin'));

grant select, insert, delete on public.nugget_photos to authenticated;

-- Which photo a nugget's card uses:
--   null    → the built-in Pastor Emeka photo (only on his messages)
--   'none'  → no photo
--   a URL   → that library photo
alter table public.nuggets add column if not exists photo_url text;
