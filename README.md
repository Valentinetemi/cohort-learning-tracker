# Cohort Learning Tracker

A course-tracking web app for a coached cohort of 300-level CS students moving from
**databases → backend → building an AI application**, at their own pace, with regular
check-ins from the coach.

Built with **Next.js (App Router, TypeScript)**, **Supabase** (Auth + Postgres + Row Level
Security) and **Tailwind CSS**. Deploys to **Vercel**. Designed to work well on phones.

---

## Features

**Students**

- Sign up / log in with email + password, full name and matric number
- Dashboard of the learning path grouped into stages: Frontend, Database, Backend, AI Application, Final Project
- Each item shows title, description, provider, estimated time and a link that opens in a new tab
- Mark each item as **Not started / In progress / Completed / Skipped**. Items can be done in any order;
  "Skipped" is for things a student already knows (every stage except the final project)
- Short note per item (what they learned, or where they're stuck)
- Submit the final project's GitHub repo URL and live demo URL
- Overall progress bar (counts required items; optional items are shown separately)
- Announcements and the date and time of the next check-in

**Admin (coach)**

- Table of all students with status and notes per item, plus submitted links
- Students with **no progress updates in 7+ days** are highlighted in red and sorted to the top,
  with a "Needs attention" filter and search by name or matric number
- Add, edit, reorder (↑/↓), move between stages or delete courses, with no code changes
- Post and delete announcements, and set or clear the next check-in date and time
- Export everything as CSV (one row per student per course)

---

## Tech stack & project structure

```
app/
  (auth)/login, (auth)/signup   Sign-up and log-in pages + server actions
  auth/callback                 Handles the email-confirmation link
  auth/signout                  Log out (POST)
  dashboard/                    Student dashboard, course cards, submission form
  admin/                        Students table (admin home)
  admin/courses/                Course management
  admin/announcements/          Announcements + next check-in
  admin/export/                 CSV download (route handler)
components/                     Shared UI (header, progress bar, badges…)
lib/
  supabase/server.ts            Supabase client for server code
  supabase/proxy.ts             Session refresh + redirect signed-out users
  auth.ts                       requireProfile / requireAdmin helpers
  students.ts                   Joins students with progress, flags inactivity
proxy.ts                        Next.js 16 proxy (formerly "middleware")
supabase/migrations/            SQL: schema + RLS, then seed courses
```

### Data model

| Table           | Purpose                                                                 |
| --------------- | ----------------------------------------------------------------------- |
| `profiles`      | One per user: full name, matric number, email, `role` (`student`/`admin`) |
| `courses`       | Learning items: stage, title, description, provider, time, URL, optional, position |
| `progress`      | One row per student per course: status + note                           |
| `submissions`   | One per student: final project repo URL + live demo URL                 |
| `announcements` | Posts from the coach                                                    |
| `app_settings`  | A single row holding the next check-in date/time and details            |

### Security (Row Level Security)

- Students can **only read and write their own** `progress` and `submissions`, and read only their own profile.
- Everyone signed in can **read** courses, announcements and the check-in setting.
- Only admins can read everyone's data and create/update/delete courses, announcements and settings.
- Students cannot change their own role (there is no student update policy on `profiles`).
- Signed-out visitors have no access to any table.
- Every admin page and server action also checks the role on the server.

---

## Setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. When it's ready, open **SQL Editor** → **New query**, paste the contents of
   [`supabase/migrations/20261214000000_initial_schema.sql`](supabase/migrations/20261214000000_initial_schema.sql)
   and click **Run**.
3. Run [`supabase/migrations/20261214000100_seed_courses.sql`](supabase/migrations/20261214000100_seed_courses.sql)
   the same way to add the initial learning items.

> Using the Supabase CLI instead? `supabase link --project-ref <ref>` then `supabase db push`.

### 2. Configure authentication

In **Authentication → Sign In / Providers**, make sure **Email** is enabled.

- **Confirm email** is on by default: students must click the link in their inbox before
  logging in. Turn it off if you'd rather they get in straight away.
- In **Authentication → URL Configuration** set:
  - **Site URL**: your production URL, e.g. `https://your-app.vercel.app`
  - **Redirect URLs**: add `http://localhost:3000/**` and `https://your-app.vercel.app/**`

> Supabase's built-in email service only sends a few emails per hour. For a whole cohort,
> set up custom SMTP under **Project Settings → Authentication → SMTP Settings** (e.g. Resend,
> Brevo or Gmail SMTP), or turn off email confirmation.

### 3. Environment variables

Copy the example file:

```bash
cp .env.example .env.local
```

| Variable                        | Where to find it                                                        |
| ------------------------------- | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase → **Project Settings → API** → Project URL                     |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same page → `anon` `public` key (or the new **publishable** key)        |
| `NEXT_PUBLIC_APP_TIMEZONE`      | Optional. IANA timezone for displaying check-in times. Default `Africa/Lagos` |

Never put the `service_role` / secret key in this app. It isn't needed.

### 4. Run locally

Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open <http://localhost:3000> and sign up.

Other scripts: `npm run build`, `npm run lint`, `npm run typecheck`.

### 5. Make your account an admin

1. Sign up through the app like a student (use any staff ID as the matric number).
2. In Supabase → **SQL Editor**, run:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'you@example.com';
   ```

3. Refresh the app. You'll see an **Admin** link in the header. Admins don't appear in the
   students table or the CSV export.

To remove admin rights, set `role = 'student'` the same way.

### 6. Deploy to Vercel

1. Push this repo to GitHub.
2. In [Vercel](https://vercel.com) → **Add New… → Project** → import the repo. The framework
   is detected as Next.js automatically.
3. Under **Environment Variables** add `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` (and optionally `NEXT_PUBLIC_APP_TIMEZONE`).
4. Click **Deploy**.
5. Copy your production URL (e.g. `https://your-app.vercel.app`) back into Supabase →
   **Authentication → URL Configuration** as the Site URL, and add it to Redirect URLs.

Every push to `main` redeploys automatically.

---

## Using the app

### As the coach

- **Admin → Students**: the main check-in view. Red rows have had no progress update for
  7+ days (counting from sign-up if they've never updated anything). Long notes are shortened to a
  few lines; hover over one on desktop or use the CSV export to read it in full. The table scrolls
  sideways on phones.
- **Admin → Courses**: add items, fill in missing links (e.g. the CS50 Web Programming URL),
  reorder with ↑/↓, or mark items optional. Deleting a course also deletes students'
  progress and notes for it.
- **Admin → Announcements & check-in**: post updates and set the next session. Students see
  check-in times in `NEXT_PUBLIC_APP_TIMEZONE`.
- **Export CSV**: downloads `cohort-progress-YYYY-MM-DD.csv`, ready for Excel or Google Sheets.

### How progress is calculated

Overall progress = **required** items that are completed or skipped ÷ total required items. Optional items never
lower a student's percentage. They're counted separately ("1 of 2 optional").

---

## Seeded learning path

| Stage          | Item                                                         | Notes                         |
| -------------- | ------------------------------------------------------------ | ----------------------------- |
| Frontend       | [Next.js Learn course](https://nextjs.org/learn)             | Vercel, free; refresher, skippable |
| Database       | [CS50's Introduction to Databases with SQL](https://cs50.harvard.edu/sql) | Harvard, free                 |
| Backend        | [FastAPI official tutorial](https://fastapi.tiangolo.com/tutorial/) | Free                          |
| Backend        | CS50's Web Programming with Python and JavaScript            | Optional alternative; URL left empty to fill in from Admin → Courses |
| AI Application | [Build Real-World Applications with AI](https://www.coursera.org/learn/build-real-world-applications-with-ai) | Coursera, optional            |
| Final Project  | Build a small AI-powered app with its own database, backend API and frontend | Required; submit repo + demo links |

The whole path is planned for about **6 weeks**: a quick Frontend refresher in the first days of week 1, Database in weeks 1–2, Backend in weeks 3–4, and the final project in weeks 5–6 (the optional AI course runs alongside it in week 5). Edit times and descriptions in **Admin → Courses**.
