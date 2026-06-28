alter table public.members
  add column if not exists genotype    text,
  add column if not exists blood_group text;
