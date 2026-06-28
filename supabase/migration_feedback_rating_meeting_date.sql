-- Feedback enrichment: per-meeting rating + meeting date.
--
-- Adds an overall 1–5 rating to each response (for average scores & trends the
-- Pastor can see at a glance) and a meeting_date to each form (so feedback is
-- tied to the actual meeting it reviews, not just when the form was created).
--
-- Backward compatible — both columns are nullable, so existing rows stay valid.
-- Idempotent. Run in the Supabase SQL editor.

alter table public.feedback_forms
  add column if not exists meeting_date date;

alter table public.feedback_responses
  add column if not exists rating int;

-- Constrain rating to 1–5 (guarded so re-runs don't error).
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'feedback_responses_rating_check'
  ) then
    alter table public.feedback_responses







    
      add constraint feedback_responses_rating_check check (rating between 1 and 5);
  end if;
end $$;

-- Refresh PostgREST's schema cache so the new columns are usable immediately
-- (otherwise inserts can briefly fail with PGRST204 until the auto-reload).
notify pgrst, 'reload schema';
