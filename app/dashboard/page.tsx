import { AppHeader } from "@/components/AppHeader";
import { ProgressBar } from "@/components/ProgressBar";
import { requireProfile } from "@/lib/auth";
import { STAGES } from "@/lib/constants";
import { formatDate, formatDateTime } from "@/lib/format";
import { computeProgress } from "@/lib/progress";
import type { Announcement, AppSettings, Course, Progress, Submission } from "@/lib/types";
import { CourseCard } from "./CourseCard";
import { SubmissionForm } from "./SubmissionForm";

export const metadata = { title: "My learning path · Cohort Learning Tracker" };

export default async function DashboardPage() {
  const { supabase, profile } = await requireProfile();

  const [coursesRes, progressRes, submissionRes, announcementsRes, settingsRes] = await Promise.all([
    supabase.from("courses").select("*").order("position"),
    supabase.from("progress").select("*").eq("user_id", profile.id),
    supabase.from("submissions").select("*").eq("user_id", profile.id).maybeSingle<Submission>(),
    supabase.from("announcements").select("*").order("created_at", { ascending: false }).limit(5),
    supabase.from("app_settings").select("next_checkin_at, checkin_details").eq("id", 1).maybeSingle<AppSettings>(),
  ]);

  const courses = (coursesRes.data ?? []) as Course[];
  const progress = (progressRes.data ?? []) as Progress[];
  const announcements = (announcementsRes.data ?? []) as Announcement[];
  const settings = settingsRes.data;
  const byCourse = new Map(progress.map((p) => [p.course_id, p]));
  const stats = computeProgress(courses, progress);

  const nextCheckin =
    settings?.next_checkin_at && new Date(settings.next_checkin_at).getTime() > Date.now()
      ? settings.next_checkin_at
      : null;

  return (
    <>
      <AppHeader profile={profile} />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <section className="card p-4 sm:p-6">
          <p className="text-sm text-slate-500">Welcome back,</p>
          <h1 className="text-xl font-bold sm:text-2xl">{profile.full_name}</h1>
          <p className="text-xs text-slate-500">{profile.matric_number}</p>
          <div className="mt-4">
            <div className="mb-1.5 flex items-baseline justify-between text-sm">
              <span className="font-medium">Overall progress</span>
              <span className="font-semibold text-brand-700">{stats.percent}%</span>
            </div>
            <ProgressBar percent={stats.percent} />
            <p className="mt-1.5 text-xs text-slate-500">
              {stats.requiredDone} of {stats.requiredTotal} required items completed
              {stats.optionalTotal > 0 && ` · ${stats.optionalDone} of ${stats.optionalTotal} optional`}
            </p>
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="card p-4 sm:p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Next check-in</h2>
            {nextCheckin ? (
              <>
                <p className="mt-1 text-lg font-semibold text-brand-700">{formatDateTime(nextCheckin)}</p>
                {settings?.checkin_details && (
                  <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{settings.checkin_details}</p>
                )}
              </>
            ) : (
              <p className="mt-1 text-sm text-slate-500">No check-in scheduled yet.</p>
            )}
          </section>

          <section className="card p-4 sm:p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Announcements</h2>
            {announcements.length === 0 ? (
              <p className="mt-1 text-sm text-slate-500">Nothing new yet.</p>
            ) : (
              <ul className="mt-2 max-h-64 space-y-3 overflow-y-auto">
                {announcements.map((a) => (
                  <li key={a.id} className="border-l-2 border-brand-500 pl-3">
                    <p className="font-semibold leading-snug">{a.title}</p>
                    {a.body && <p className="whitespace-pre-line text-sm text-slate-700">{a.body}</p>}
                    <p className="mt-0.5 text-xs text-slate-400">{formatDate(a.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {STAGES.map((stage) => {
          const items = courses.filter((c) => c.stage === stage.id);
          if (items.length === 0 && stage.id !== "final_project") return null;
          return (
            <section key={stage.id} className="space-y-3">
              <div>
                <h2 className="text-lg font-bold">{stage.label}</h2>
                <p className="text-sm text-slate-500">{stage.blurb}</p>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {items.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    initialStatus={byCourse.get(course.id)?.status ?? "not_started"}
                    initialNote={byCourse.get(course.id)?.note ?? ""}
                  />
                ))}
              </div>
              {stage.id === "final_project" && <SubmissionForm submission={submissionRes.data} />}
            </section>
          );
        })}
      </main>
    </>
  );
}
