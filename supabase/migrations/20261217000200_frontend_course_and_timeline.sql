-- Add the Frontend refresher and fit the whole path into 6 weeks.

insert into public.courses (stage, position, title, description, provider, estimated_time, url, is_optional)
select
  'frontend', 1,
  'Next.js Learn course',
  'A quick refresher on React and Next.js (App Router), the stack your final project frontend can use. Already confident? Mark it Skipped and move on to databases.',
  'Vercel (free)',
  'Week 1 · first few days, skip if confident',
  'https://nextjs.org/learn',
  false
where not exists (select 1 from public.courses where stage = 'frontend');

update public.courses set estimated_time = 'Weeks 1–2 · ~8–10 hrs/week'
where stage = 'database' and title like 'CS50''s Introduction to Databases%';
