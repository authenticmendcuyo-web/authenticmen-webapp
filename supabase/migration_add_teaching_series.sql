-- Run this once in the Supabase SQL editor to add teaching series grouping
-- (e.g. "Men of Purpose · Part 2") to an existing database that already has
-- migration_add_teachings.sql applied.

alter table public.teachings add column if not exists series text;
alter table public.teachings add column if not exists series_order integer;

create index if not exists teachings_series_idx on public.teachings (series);
