-- Run once after migration_nugget_photos.sql. Lets the public teaching page
-- show the nuggets from that message, revealed day by day: only nuggets whose
-- day has arrived (Nigeria time) are returned, plus a count of those still to
-- come. The nuggets table itself stays closed to the public — this function is
-- the only way in, and it returns just the quote, scripture and date.
-- Additive: creates one function, changes no tables.

create or replace function public.teaching_nuggets(p_teaching_id uuid)
returns json
language sql
stable
security definer
set search_path = public
as $$
  with n as (
    select nu.id, nu.quote, nu.scripture, nu.share_on, nu.created_at
    from public.nuggets nu
    join public.sermons s on s.id = nu.sermon_id
    where s.teaching_id = p_teaching_id
  ),
  today as (select (now() at time zone 'Africa/Lagos')::date as d)
  select json_build_object(
    'nuggets', coalesce(
      (select json_agg(json_build_object('id', n.id, 'quote', n.quote, 'scripture', n.scripture, 'share_on', n.share_on)
                       order by n.share_on, n.created_at)
         from n, today where n.share_on <= today.d),
      '[]'::json),
    'upcoming', (select count(*) from n, today where n.share_on > today.d)
  );
$$;

grant execute on function public.teaching_nuggets(uuid) to anon, authenticated;
