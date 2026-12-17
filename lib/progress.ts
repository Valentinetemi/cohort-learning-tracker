import { DONE_STATUSES } from "./constants";
import type { Course, Progress } from "./types";

/** Percentage of required (non-optional) items done, i.e. completed or skipped. */
export function computeProgress(courses: Course[], progress: Pick<Progress, "course_id" | "status">[]) {
  const completed = new Set(progress.filter((p) => DONE_STATUSES.includes(p.status)).map((p) => p.course_id));
  const required = courses.filter((c) => !c.is_optional);
  const optional = courses.filter((c) => c.is_optional);
  const requiredDone = required.filter((c) => completed.has(c.id)).length;
  const optionalDone = optional.filter((c) => completed.has(c.id)).length;
  const percent = required.length ? Math.round((requiredDone / required.length) * 100) : 0;
  return { percent, requiredDone, requiredTotal: required.length, optionalDone, optionalTotal: optional.length };
}
