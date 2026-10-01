  -- Run once after migration_teaching_nuggets_shared.sql. Lets nuggets be made
  -- straight from a published teaching (its written summary), not only from a
  -- sermon transcript. Adds one nullable column; existing sermon nuggets keep
  -- working unchanged (their teaching still comes from sermons.teaching_id).

  alter table public.nuggets
    add column if not exists teaching_id uuid references public.teachings(id) on delete set null;
  create index if not exists nuggets_teaching_idx on public.nuggets (teaching_id);

  -- The public teaching page now also shows nuggets made directly from it.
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
      left join public.sermons s on s.id = nu.sermon_id
      where nu.teaching_id = p_teaching_id or s.teaching_id = p_teaching_id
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
