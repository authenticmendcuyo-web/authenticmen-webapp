-- Run once after migration_teaching_nuggets.sql. Changes what the public
-- teaching page shows: only nuggets an admin has actually shared (tapped Share
-- or Download on the Nuggets page), instead of every nugget whose date has
-- arrived. "upcoming" becomes the number not shared yet.
-- Replaces the one function; no tables change.

create or replace function public.teaching_nuggets(p_teaching_id uuid)
returns json
language sql
stable
security definer
set search_path = public
as $$
  with n as (
    select nu.id, nu.quote, nu.scripture, nu.share_on, nu.created_at, nu.shared_at
    from public.nuggets nu
    join public.sermons s on s.id = nu.sermon_id
    where s.teaching_id = p_teaching_id
  )
  select json_build_object(
    'nuggets', coalesce(
      (select json_agg(json_build_object('id', n.id, 'quote', n.quote, 'scripture', n.scripture, 'share_on', n.share_on)
                       order by n.share_on, n.created_at)
         from n where n.shared_at is not null),
      '[]'::json),
    'upcoming', (select count(*) from n where n.shared_at is null)
  );
$$;

grant execute on function public.teaching_nuggets(uuid) to anon, authenticated;
