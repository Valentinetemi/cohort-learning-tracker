import Link from "next/link";
import { ProgressBar } from "@/components/ProgressBar";
import { StatusBadge } from "@/components/StatusBadge";
import { requireAdmin } from "@/lib/auth";
import { INACTIVE_AFTER_DAYS, STAGES } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { buildStudentRows } from "@/lib/students";
import type { Course, Profile, Progress, Submission } from "@/lib/types";

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string; q?: string }>;
}) {
  const { show, q } = await searchParams;
  const { supabase } = await requireAdmin();

  const [studentsRes, coursesRes, progressRes, submissionsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("role", "student"),
    supabase.from("courses").select("*").order("position"),
    supabase.from("progress").select("*"),
    supabase.from("submissions").select("*"),
  ]);

  const stageOrder = STAGES.map((s) => s.id);
  const courses = ((coursesRes.data ?? []) as Course[]).sort(
    (a, b) => stageOrder.indexOf(a.stage) - stageOrder.indexOf(b.stage) || a.position - b.position,
  );
  const allRows = buildStudentRows(
    (studentsRes.data ?? []) as Profile[],
    courses,
    (progressRes.data ?? []) as Progress[],
    (submissionsRes.data ?? []) as Submission[],
  );

  const query = (q ?? "").trim().toLowerCase();
  const rows = allRows.filter(
    (r) =>
      (show !== "attention" || r.needsAttention) &&
      (!query ||
        r.profile.full_name.toLowerCase().includes(query) ||
        r.profile.matric_number.toLowerCase().includes(query)),
  );

  const attentionCount = allRows.filter((r) => r.needsAttention).length;
  const finishedCount = allRows.filter((r) => r.finished).length;
  const avg = allRows.length ? Math.round(allRows.reduce((s, r) => s + r.percent, 0) / allRows.length) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Students" value={allRows.length} />
        <Stat label="Average progress" value={`${avg}%`} />
        <Stat label="Finished" value={finishedCount} />
        <Stat label={`Inactive ${INACTIVE_AFTER_DAYS}+ days`} value={attentionCount} tone={attentionCount ? "warn" : undefined} />
      </div>

      <form className="flex flex-col gap-2 sm:flex-row sm:items-center" action="/admin">
        <input name="q" defaultValue={q} placeholder="Search name or matric number" className="input sm:max-w-xs" />
        <select name="show" defaultValue={show ?? "all"} className="input sm:w-auto">
          <option value="all">All students</option>
          <option value="attention">Needs attention only</option>
        </select>
        <button type="submit" className="btn-secondary">Apply</button>
        {(q || show) && (
          <Link href="/admin" className="text-sm text-slate-500 hover:underline">Clear</Link>
        )}
      </form>

      <p className="flex items-center gap-2 text-xs text-slate-500">
        <span className="inline-block h-3 w-3 rounded-sm bg-red-100 ring-1 ring-red-300" />
        Highlighted rows have had no progress updates for {INACTIVE_AFTER_DAYS}+ days. Scroll sideways to see every course.
      </p>

      {rows.length === 0 ? (
        <div className="card p-6 text-center text-sm text-slate-500">
          {allRows.length === 0 ? "No students have signed up yet." : "No students match this filter."}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="sticky left-0 z-10 bg-slate-50 px-3 py-3">Student</th>
                <th className="px-3 py-3">Progress</th>
                <th className="px-3 py-3">Last update</th>
                {courses.map((c) => (
                  <th key={c.id} className="min-w-52 px-3 py-3 normal-case tracking-normal" title={c.title}>
                    <span className="line-clamp-2">{c.title}</span>
                  </th>
                ))}
                <th className="min-w-48 px-3 py-3">Final project</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => {
                const rowBg = r.needsAttention ? "bg-red-50" : "bg-white";
                return (
                  <tr key={r.profile.id} className={`${rowBg} align-top`}>
                    <td className={`sticky left-0 z-10 min-w-44 px-3 py-3 ${rowBg}`}>
                      <p className="font-semibold">{r.profile.full_name}</p>
                      <p className="text-xs text-slate-500">{r.profile.matric_number}</p>
                      {r.profile.email && <p className="break-all text-xs text-slate-400">{r.profile.email}</p>}
                    </td>
                    <td className="min-w-32 px-3 py-3">
                      <p className="mb-1 font-semibold">{r.percent}%</p>
                      <ProgressBar percent={r.percent} size="sm" />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {r.lastActivity ? formatDate(r.lastActivity) : <span className="text-slate-400">Never</span>}
                      <p className={`text-xs ${r.needsAttention ? "font-semibold text-red-700" : "text-slate-500"}`}>
                        {r.lastActivity ? `${r.inactiveDays}d ago` : `joined ${r.inactiveDays}d ago`}
                      </p>
                    </td>
                    {courses.map((c) => {
                      const p = r.progress.get(c.id);
                      return (
                        <td key={c.id} className="px-3 py-3">
                          <StatusBadge status={p?.status ?? "not_started"} />
                          {p?.note && (
                            <p className="mt-1 line-clamp-4 whitespace-pre-line text-xs text-slate-600" title={p.note}>
                              {p.note}
                            </p>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-3 py-3 text-xs">
                      {r.submission?.repo_url || r.submission?.demo_url ? (
                        <div className="space-y-1">
                          {r.submission.repo_url && (
                            <a href={r.submission.repo_url} target="_blank" rel="noopener noreferrer" className="block break-all font-medium text-brand-600 hover:underline">
                              Repo ↗
                            </a>
                          )}
                          {r.submission.demo_url && (
                            <a href={r.submission.demo_url} target="_blank" rel="noopener noreferrer" className="block break-all font-medium text-brand-600 hover:underline">
                              Live demo ↗
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">Not submitted</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: "warn" }) {
  return (
    <div className={`card p-3 sm:p-4 ${tone === "warn" ? "border-red-200 bg-red-50" : ""}`}>
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-2xl font-bold ${tone === "warn" ? "text-red-700" : ""}`}>{value}</p>
    </div>
  );
}
