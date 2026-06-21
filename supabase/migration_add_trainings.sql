-- Run this once in the Supabase SQL editor — adds the Dominion City trainings
-- field (DCA / DLI / Encounter) to members. Safe to re-run.

alter table public.members add column if not exists trainings text[] not null default '{}';
