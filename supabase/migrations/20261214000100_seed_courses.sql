-- =============================================================================
-- Seed the initial learning path. Safe to run once after the schema migration.
-- After this, manage courses from the app's Admin → Courses page.
-- =============================================================================

insert into public.courses (stage, position, title, description, provider, estimated_time, url, is_optional) values
(
  'database', 1,
  'CS50''s Introduction to Databases with SQL',
  'Focus on querying, relating and designing tables.',
  'Harvard (free)',
  '~7 weeks',
  'https://cs50.harvard.edu/sql',
  false
),
(
  'backend', 1,
  'FastAPI official tutorial',
  'Build an API, connect it to a database.',
  'FastAPI (free)',
  '~2–3 weeks',
  'https://fastapi.tiangolo.com/tutorial/',
  false
),
(
  'backend', 2,
  'Optional alternative: CS50''s Web Programming with Python and JavaScript',
  'Backend and database lectures.',
  'Harvard (free)',
  '~3–4 weeks',
  null,
  true
),
(
  'ai_application', 1,
  'Build Real-World Applications with AI',
  'Learn how to design and build practical applications powered by AI.',
  'Coursera',
  '~2–3 weeks',
  'https://www.coursera.org/learn/build-real-world-applications-with-ai',
  true
),
(
  'final_project', 1,
  'Final project: build a small AI-powered application',
  'Build a small AI-powered application with its own database, backend API and frontend. Publish it on GitHub with a README and deploy it live. Requirement: you must be able to explain every file in your repo in your own words.',
  'Self-directed',
  '~3–4 weeks',
  null,
  false
);
