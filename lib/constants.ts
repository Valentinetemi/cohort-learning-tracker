import type { ProgressStatus, Stage } from "./types";

export const STAGES: { id: Stage; label: string; blurb: string }[] = [
  { id: "frontend", label: "Stage 1 · Frontend", blurb: "A quick refresher. Skip it if you're confident." },
  { id: "database", label: "Stage 2 · Database", blurb: "Query, relate and design tables." },
  { id: "backend", label: "Stage 3 · Backend", blurb: "Build an API and connect it to a database." },
  { id: "ai_application", label: "Stage 4 · AI Application", blurb: "Learn to build real apps with AI." },
  { id: "final_project", label: "Stage 5 · Final Project", blurb: "Ship your own AI-powered app." },
];

export const STAGE_LABEL: Record<Stage, string> = Object.fromEntries(
  STAGES.map((s) => [s.id, s.label]),
) as Record<Stage, string>;

export const STATUS_OPTIONS: { id: ProgressStatus; label: string }[] = [
  { id: "not_started", label: "Not started" },
  { id: "in_progress", label: "In progress" },
  { id: "completed", label: "Completed" },
  { id: "skipped", label: "Skipped" },
];

/** Statuses that count towards progress. */
export const DONE_STATUSES: ProgressStatus[] = ["completed", "skipped"];

/** Stages whose items can't be skipped. */
export const UNSKIPPABLE_STAGES: Stage[] = ["final_project"];

export const STATUS_LABEL: Record<ProgressStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
  skipped: "Skipped",
};

export const INACTIVE_AFTER_DAYS = 7;
export const NOTE_MAX_LENGTH = 1000;
