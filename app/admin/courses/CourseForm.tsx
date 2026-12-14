"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage";
import { STAGES } from "@/lib/constants";
import type { Course } from "@/lib/types";
import { createCourse, updateCourse } from "./actions";

export function CourseForm({ course }: { course?: Course }) {
  const [state, action, pending] = useActionState(course ? updateCourse : createCourse, null);
  const key = course?.id ?? "new";

  return (
    <form action={action} className="space-y-3">
      {course && <input type="hidden" name="id" value={course.id} />}
      <FormMessage state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`title-${key}`} className="label">Title</label>
          <input id={`title-${key}`} name="title" required maxLength={200} defaultValue={course?.title} className="input" />
        </div>
        <div>
          <label htmlFor={`stage-${key}`} className="label">Stage</label>
          <select id={`stage-${key}`} name="stage" defaultValue={course?.stage ?? "database"} className="input">
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`provider-${key}`} className="label">Provider</label>
          <input id={`provider-${key}`} name="provider" defaultValue={course?.provider} placeholder="e.g. Harvard (free)" className="input" />
        </div>
        <div>
          <label htmlFor={`time-${key}`} className="label">Estimated time</label>
          <input id={`time-${key}`} name="estimated_time" defaultValue={course?.estimated_time} placeholder="e.g. ~2 weeks" className="input" />
        </div>
        <div>
          <label htmlFor={`url-${key}`} className="label">Link (optional)</label>
          <input id={`url-${key}`} name="url" type="url" defaultValue={course?.url ?? ""} placeholder="https://…" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`desc-${key}`} className="label">Description</label>
          <textarea id={`desc-${key}`} name="description" rows={3} defaultValue={course?.description} className="input" />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_optional" defaultChecked={course?.is_optional} className="h-4 w-4 rounded" />
          Optional item
        </label>
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : course ? "Save changes" : "Add course"}
        </button>
      </div>
    </form>
  );
}
