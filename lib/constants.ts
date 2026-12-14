import type { ProgressStatus, Stage } from "./types";

export const STAGES: { id: Stage; label: string; blurb: string }[] = [
  { id: "database", label: "Stage 1 · Database", blurb: "Query, relate and design tables." },
  { id: "backend", label: "Stage 2 · Backend", blurb: "Build an API and connect it to a database." },
  { id: "ai_application", label: "Stage 3 · AI Application", blurb: "Learn to build real apps with AI." },
  { id: "final_project", label: "Stage 4 · Final Project", blurb: "Ship your own AI-powered app." },
];

export const STAGE_LABEL: Record<Stage, string> = Object.fromEntries(
  STAGES.map((s) => [s.id, s.label]),
) as Record<Stage, string>;

export const STATUS_OPTIONS: { id: ProgressStatus; label: string }[] = [
  { id: "not_started", label: "Not started" },
  { id: "in_progress", label: "In progress" },
  { id: "completed", label: "Completed" },
];

export const STATUS_LABEL: Record<ProgressStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

export const INACTIVE_AFTER_DAYS = 7;
export const NOTE_MAX_LENGTH = 1000;
