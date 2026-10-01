-- Run once after migration_nuggets_from_teachings.sql. Nuggets are no longer
-- scheduled to a weekday: an admin makes up to 15 per message and picks which
-- to post, and when. The share_on column stays (old rows keep their dates)
-- but new nuggets leave it empty. Public teaching pages list shared nuggets in
-- the order they were shared.

alter table public.nuggets alter column share_on drop not null;

create or replace function public.teaching_nuggets(p_teaching_id uuid)
returns json
language sql
stable
security definer
set search_path = public
as $$
  with n as (
    select nu.id, nu.quote, nu.scripture, nu.created_at, nu.shared_at
    from public.nuggets nu
    left join public.sermons s on s.id = nu.sermon_id
    where nu.teaching_id = p_teaching_id or s.teaching_id = p_teaching_id
  )
  select json_build_object(
    'nuggets', coalesce(
      (select json_agg(json_build_object('id', n.id, 'quote', n.quote, 'scripture', n.scripture)
                       order by n.shared_at, n.created_at)
         from n where n.shared_at is not null),
      '[]'::json),
    'upcoming', (select count(*) from n where n.shared_at is null)
  );
$$;

grant execute on function public.teaching_nuggets(uuid) to anon, authenticated;
