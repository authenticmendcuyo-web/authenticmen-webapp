-- Run once after migration_nuggets_unscheduled.sql. Each nugget card can use
-- one of two designs — 'dark' (the original) or 'light' — so posts can
-- alternate. Existing nuggets stay 'dark'. Adds one column.

alter table public.nuggets
  add column if not exists design text not null default 'dark'
  check (design in ('dark', 'light'));
