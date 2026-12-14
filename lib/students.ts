import { INACTIVE_AFTER_DAYS } from "./constants";
import { daysSince } from "./format";
import { computeProgress } from "./progress";
import type { Course, Profile, Progress, Submission } from "./types";

export type StudentRow = {
  profile: Profile;
  progress: Map<string, Progress>;
  submission: Submission | null;
  percent: number;
  lastActivity: string | null;
  inactiveDays: number;
  needsAttention: boolean;
  finished: boolean;
};

/** Joins students with their progress and flags anyone inactive for 7+ days. */
export function buildStudentRows(
  students: Profile[],
  courses: Course[],
  progress: Progress[],
  submissions: Submission[],
  now = Date.now(),
): StudentRow[] {
  const subByUser = new Map(submissions.map((s) => [s.user_id, s]));

  return students
    .map((profile) => {
      const mine = progress.filter((p) => p.user_id === profile.id);
      const submission = subByUser.get(profile.id) ?? null;
      const stamps = [...mine.map((p) => p.updated_at), submission?.updated_at].filter(Boolean) as string[];
      const lastActivity = stamps.length ? stamps.reduce((a, b) => (a > b ? a : b)) : null;
      const { percent } = computeProgress(courses, mine);
      const finished = percent === 100;
      // With no activity at all, count from the day they signed up.
      const inactiveDays = daysSince(lastActivity ?? profile.created_at, now);
      return {
        profile,
        progress: new Map(mine.map((p) => [p.course_id, p])),
        submission,
        percent,
        lastActivity,
        inactiveDays,
        needsAttention: !finished && inactiveDays >= INACTIVE_AFTER_DAYS,
        finished,
      };
    })
    .sort(
      (a, b) =>
        Number(b.needsAttention) - Number(a.needsAttention) ||
        a.profile.full_name.localeCompare(b.profile.full_name),
    );
}
