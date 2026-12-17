"use client";

import { useState, useTransition } from "react";
import { NOTE_MAX_LENGTH, STATUS_OPTIONS, UNSKIPPABLE_STAGES } from "@/lib/constants";
import type { Course, ProgressStatus } from "@/lib/types";
import { saveNote, saveStatus } from "./actions";

const ACTIVE: Record<ProgressStatus, string> = {
  not_started: "bg-white text-slate-800 shadow-sm ring-1 ring-slate-300",
  in_progress: "bg-amber-500 text-white shadow-sm",
  completed: "bg-emerald-600 text-white shadow-sm",
  skipped: "bg-sky-600 text-white shadow-sm",
};

export function CourseCard({
  course,
  initialStatus,
  initialNote,
}: {
  course: Course;
  initialStatus: ProgressStatus;
  initialNote: string;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [note, setNote] = useState(initialNote);
  const [savedNote, setSavedNote] = useState(initialNote);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const options = UNSKIPPABLE_STAGES.includes(course.stage)
    ? STATUS_OPTIONS.filter((o) => o.id !== "skipped")
    : STATUS_OPTIONS;

  function changeStatus(next: ProgressStatus) {
    if (next === status) return;
    const previous = status;
    setStatus(next);
    startTransition(async () => {
      const res = await saveStatus(course.id, next);
      if (!res?.ok) setStatus(previous);
      setMessage(res ? { ok: res.ok, text: res.message } : null);
    });
  }

  function submitNote(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveNote(course.id, note);
      if (res?.ok) setSavedNote(note.trim());
      setMessage(res ? { ok: res.ok, text: res.message } : null);
    });
  }

  const noteDirty = note.trim() !== savedNote;

  return (
    <article className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-semibold leading-snug">{course.title}</h3>
        {course.is_optional && (
          <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-800">Optional</span>
        )}
      </div>

      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
        {course.provider && <span>{course.provider}</span>}
        {course.estimated_time && <span>⏱ {course.estimated_time}</span>}
      </div>

      {course.description && <p className="mt-2 text-sm text-slate-700">{course.description}</p>}

      {course.url ? (
        <a
          href={course.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
        >
          Open course <span aria-hidden>↗</span>
        </a>
      ) : (
        <p className="mt-3 text-xs italic text-slate-400">Link coming soon</p>
      )}

      <fieldset className="mt-4" disabled={pending}>
        <legend className="sr-only">Status</legend>
        <div
          className={`grid gap-1 rounded-lg bg-slate-100 p-1 ${
            options.length === 4 ? "grid-cols-2 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4" : "grid-cols-3"
          }`}
        >
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => changeStatus(opt.id)}
              aria-pressed={status === opt.id}
              className={`rounded-md px-1 py-2 text-xs font-semibold transition sm:text-sm ${
                status === opt.id ? ACTIVE[opt.id] : "text-slate-600 hover:bg-white/60"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>

      <form onSubmit={submitNote} className="mt-3">
        <label htmlFor={`note-${course.id}`} className="label text-xs">
          Your note: what you learned or where you&apos;re stuck
        </label>
        <textarea
          id={`note-${course.id}`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={NOTE_MAX_LENGTH}
          rows={2}
          className="input resize-y"
          placeholder="e.g. Finished week 3 on JOINs. Confused about many-to-many tables."
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <span
            className={`text-xs ${message ? (message.ok ? "text-emerald-700" : "text-red-600") : "text-slate-400"}`}
            aria-live="polite"
          >
            {pending ? "Saving…" : message?.text ?? `${note.length}/${NOTE_MAX_LENGTH}`}
          </span>
          <button type="submit" disabled={pending || !noteDirty} className="btn-secondary px-3 py-1.5">
            Save note
          </button>
        </div>
      </form>
    </article>
  );
}
