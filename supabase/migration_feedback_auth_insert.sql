-- Fix: "Submit feedback — something went wrong, try again."
--
-- The public feedback form failed for signed-in admins because the `authenticated`
-- role had no INSERT privilege on feedback_responses (only `anon` did). A coordinator
-- or super_admin testing the form while logged in was rejected by RLS.
--
-- This migration grants INSERT to authenticated and adds a matching RLS policy.
-- Idempotent — safe to run more than once. Run in the Supabase SQL editor.

-- Grant (re-affirm anon too, in case it was never applied on this project).
grant insert on public.feedback_responses to authenticated;
grant insert on public.feedback_responses to anon;

-- Allow signed-in admins to submit feedback as well.
drop policy if exists "feedback_responses_insert_auth" on public.feedback_responses;
create policy "feedback_responses_insert_auth" on public.feedback_responses
  for insert to authenticated with check (true);

-- Re-affirm the anon insert policy (idempotent).
drop policy if exists "feedback_responses_insert_anon" on public.feedback_responses;
create policy "feedback_responses_insert_anon" on public.feedback_responses
  for insert to anon with check (true);
