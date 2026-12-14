-- =============================================================================
-- Cohort Learning Tracker: schema + Row Level Security
-- Run this whole file once in Supabase Dashboard → SQL Editor (or `supabase db push`).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('student', 'admin');
create type public.progress_status as enum ('not_started', 'in_progress', 'completed');
create type public.course_stage as enum ('database', 'backend', 'ai_application', 'final_project');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- One row per auth user. Created automatically by the on_auth_user_created trigger.
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null check (char_length(full_name) between 1 and 120),
  matric_number text not null unique check (char_length(matric_number) between 1 and 40),
  email         text,
  role          public.user_role not null default 'student',
  created_at    timestamptz not null default now()
);

-- Learning items, grouped by stage and ordered by position within a stage.
create table public.courses (
  id             uuid primary key default gen_random_uuid(),
  stage          public.course_stage not null,
  title          text not null check (char_length(title) between 1 and 200),
  description    text not null default '',
  provider       text not null default '',
  estimated_time text not null default '',
  url            text check (url is null or url ~* '^https?://'),
  is_optional    boolean not null default false,
  position       integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index courses_stage_position_idx on public.courses (stage, position);

-- A student's status + note for one course.
create table public.progress (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  course_id  uuid not null references public.courses (id) on delete cascade,
  status     public.progress_status not null default 'not_started',
  note       text not null default '' check (char_length(note) <= 1000),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);
create index progress_user_idx on public.progress (user_id);

-- One final-project submission per student.
create table public.submissions (
  user_id    uuid primary key references public.profiles (id) on delete cascade,
  repo_url   text check (repo_url is null or repo_url ~* '^https?://'),
  demo_url   text check (demo_url is null or demo_url ~* '^https?://'),
  updated_at timestamptz not null default now()
);

create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (char_length(title) between 1 and 200),
  body       text not null default '' check (char_length(body) <= 5000),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index announcements_created_at_idx on public.announcements (created_at desc);

-- Single-row table holding cohort-wide settings (next check-in session).
create table public.app_settings (
  id              integer primary key default 1 check (id = 1),
  next_checkin_at timestamptz,
  checkin_details text not null default '' check (char_length(checkin_details) <= 500),
  updated_at      timestamptz not null default now()
);
insert into public.app_settings (id) values (1);

-- ---------------------------------------------------------------------------
-- Helpers & triggers
-- ---------------------------------------------------------------------------

-- SECURITY DEFINER so it can read profiles without recursing through RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Create a profile from the sign-up metadata. Role is always 'student';
-- admins are promoted manually (see README).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, matric_number, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Unnamed student'),
    coalesce(nullif(upper(trim(new.raw_user_meta_data ->> 'matric_number')), ''), new.id::text),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger courses_set_updated_at before update on public.courses
  for each row execute function public.set_updated_at();
create trigger progress_set_updated_at before update on public.progress
  for each row execute function public.set_updated_at();
create trigger submissions_set_updated_at before update on public.submissions
  for each row execute function public.set_updated_at();
create trigger app_settings_set_updated_at before update on public.app_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles      enable row level security;
alter table public.courses       enable row level security;
alter table public.progress      enable row level security;
alter table public.submissions   enable row level security;
alter table public.announcements enable row level security;
alter table public.app_settings  enable row level security;

-- profiles: students read their own row; admins read and update everyone.
-- There is deliberately no student UPDATE policy, so nobody can promote themselves.
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles: admin read all" on public.profiles
  for select to authenticated using ((select public.is_admin()));
create policy "profiles: admin update" on public.profiles
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- courses: every signed-in user can read; only admins can write.
create policy "courses: read" on public.courses
  for select to authenticated using (true);
create policy "courses: admin insert" on public.courses
  for insert to authenticated with check ((select public.is_admin()));
create policy "courses: admin update" on public.courses
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "courses: admin delete" on public.courses
  for delete to authenticated using ((select public.is_admin()));

-- progress: students read/write only their own rows; admins can read all.
create policy "progress: read own" on public.progress
  for select to authenticated using (user_id = (select auth.uid()));
create policy "progress: admin read all" on public.progress
  for select to authenticated using ((select public.is_admin()));
create policy "progress: insert own" on public.progress
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "progress: update own" on public.progress
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- submissions: same pattern as progress.
create policy "submissions: read own" on public.submissions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "submissions: admin read all" on public.submissions
  for select to authenticated using ((select public.is_admin()));
create policy "submissions: insert own" on public.submissions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "submissions: update own" on public.submissions
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- announcements: everyone signed in reads; admins write.
create policy "announcements: read" on public.announcements
  for select to authenticated using (true);
create policy "announcements: admin insert" on public.announcements
  for insert to authenticated with check ((select public.is_admin()));
create policy "announcements: admin update" on public.announcements
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "announcements: admin delete" on public.announcements
  for delete to authenticated using ((select public.is_admin()));

-- app_settings: everyone signed in reads; admins update.
create policy "app_settings: read" on public.app_settings
  for select to authenticated using (true);
create policy "app_settings: admin update" on public.app_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Privileges
-- Explicit grants so the Data API works even on projects where new tables are
-- not exposed by default. RLS above still decides which rows each user sees.
-- Signed-out visitors (anon) get nothing.
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon;
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.is_admin() to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
