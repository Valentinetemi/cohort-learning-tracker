-- New enum values. Kept in their own migration: Postgres can't use a newly
-- added enum value in the same transaction that adds it.

-- Students can mark an item they already know as skipped (counts as done).
alter type public.progress_status add value if not exists 'skipped';

-- Frontend refresher stage, placed before Database.
alter type public.course_stage add value if not exists 'frontend' before 'database';
