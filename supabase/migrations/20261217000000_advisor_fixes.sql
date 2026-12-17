-- =============================================================================
-- Fixes from the Supabase security & performance advisors.
-- =============================================================================

-- Signed-out visitors must not call is_admin() via /rest/v1/rpc. Signed-in users
-- still need it, because RLS policies run it as the caller (it only reveals
-- whether the caller themselves is an admin).
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Index the remaining foreign keys.
create index if not exists progress_course_idx on public.progress (course_id);
create index if not exists announcements_created_by_idx on public.announcements (created_by);

-- One SELECT policy per table instead of two permissive ones.
drop policy "profiles: read own" on public.profiles;
drop policy "profiles: admin read all" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy "progress: read own" on public.progress;
drop policy "progress: admin read all" on public.progress;
create policy "progress: read own or admin" on public.progress
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy "submissions: read own" on public.submissions;
drop policy "submissions: admin read all" on public.submissions;
create policy "submissions: read own or admin" on public.submissions
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
