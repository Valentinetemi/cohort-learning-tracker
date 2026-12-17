export type Role = "student" | "admin";
export type ProgressStatus = "not_started" | "in_progress" | "completed" | "skipped";
export type Stage = "frontend" | "database" | "backend" | "ai_application" | "final_project";

export type Profile = {
  id: string;
  full_name: string;
  matric_number: string;
  email: string | null;
  role: Role;
  created_at: string;
};

export type Course = {
  id: string;
  stage: Stage;
  title: string;
  description: string;
  provider: string;
  estimated_time: string;
  url: string | null;
  is_optional: boolean;
  position: number;
};

export type Progress = {
  id: string;
  user_id: string;
  course_id: string;
  status: ProgressStatus;
  note: string;
  updated_at: string;
};

export type Submission = {
  user_id: string;
  repo_url: string | null;
  demo_url: string | null;
  updated_at: string;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  created_at: string;
};

export type AppSettings = {
  next_checkin_at: string | null;
  checkin_details: string;
};

/** Shape returned by server actions used with useActionState. */
export type ActionState = { ok: boolean; message: string } | null;
