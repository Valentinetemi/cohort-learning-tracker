import { NextResponse } from "next/server";
import { adminClientOrNull } from "@/lib/auth";
import { STAGE_LABEL, STAGES, STATUS_LABEL } from "@/lib/constants";
import { toCsv } from "@/lib/csv";
import { buildStudentRows } from "@/lib/students";
import type { Course, Profile, Progress, Submission } from "@/lib/types";

/** One row per student per course, plus overall progress and project links. */
export async function GET() {
  const admin = await adminClientOrNull();
  if (!admin) return new NextResponse("Forbidden", { status: 403 });
  const { supabase } = admin;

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
  const students = buildStudentRows(
    (studentsRes.data ?? []) as Profile[],
    courses,
    (progressRes.data ?? []) as Progress[],
    (submissionsRes.data ?? []) as Submission[],
  );

  const rows: unknown[][] = [
    [
      "Full name", "Matric number", "Email", "Overall progress (%)", "Last update", "Needs attention",
      "Stage", "Course", "Optional", "Status", "Note", "Item updated at", "Repo URL", "Live demo URL",
    ],
  ];

  for (const s of students) {
    for (const c of courses) {
      const p = s.progress.get(c.id);
      rows.push([
        s.profile.full_name,
        s.profile.matric_number,
        s.profile.email,
        s.percent,
        s.lastActivity,
        s.needsAttention ? "yes" : "no",
        STAGE_LABEL[c.stage],
        c.title,
        c.is_optional ? "yes" : "no",
        STATUS_LABEL[p?.status ?? "not_started"],
        p?.note ?? "",
        p?.updated_at ?? "",
        s.submission?.repo_url ?? "",
        s.submission?.demo_url ?? "",
      ]);
    }
  }

  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="cohort-progress-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
