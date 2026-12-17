"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { NOTE_MAX_LENGTH, STATUS_OPTIONS, UNSKIPPABLE_STAGES } from "@/lib/constants";
import { cleanUrl } from "@/lib/format";
import type { ActionState, ProgressStatus } from "@/lib/types";

async function currentUserId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, userId: user?.id };
}

export async function saveStatus(courseId: string, status: ProgressStatus): Promise<ActionState> {
  if (!STATUS_OPTIONS.some((s) => s.id === status)) return { ok: false, message: "Invalid status." };
  const { supabase, userId } = await currentUserId();
  if (!userId) return { ok: false, message: "You are signed out. Please log in again." };

  if (status === "skipped") {
    const { data: course } = await supabase.from("courses").select("stage").eq("id", courseId).single();
    if (course && UNSKIPPABLE_STAGES.includes(course.stage)) {
      return { ok: false, message: "The final project can't be skipped." };
    }
  }

  const { error } = await supabase
    .from("progress")
    .upsert({ user_id: userId, course_id: courseId, status }, { onConflict: "user_id,course_id" });
  if (error) return { ok: false, message: "Could not save status. Try again." };

  revalidatePath("/dashboard");
  return { ok: true, message: "Saved" };
}

export async function saveNote(courseId: string, note: string): Promise<ActionState> {
  const trimmed = note.trim();
  if (trimmed.length > NOTE_MAX_LENGTH) {
    return { ok: false, message: `Notes can be at most ${NOTE_MAX_LENGTH} characters.` };
  }
  const { supabase, userId } = await currentUserId();
  if (!userId) return { ok: false, message: "You are signed out. Please log in again." };

  const { error } = await supabase
    .from("progress")
    .upsert({ user_id: userId, course_id: courseId, note: trimmed }, { onConflict: "user_id,course_id" });
  if (error) return { ok: false, message: "Could not save note. Try again." };

  revalidatePath("/dashboard");
  return { ok: true, message: "Note saved" };
}

export async function saveSubmission(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const repoUrl = cleanUrl(formData.get("repo_url"));
  const demoUrl = cleanUrl(formData.get("demo_url"));

  if (repoUrl === "invalid" || (repoUrl && new URL(repoUrl).hostname !== "github.com")) {
    return { ok: false, message: "Repo URL must be a GitHub link, e.g. https://github.com/you/project" };
  }
  if (demoUrl === "invalid") {
    return { ok: false, message: "Live demo URL must start with http:// or https://" };
  }

  const { supabase, userId } = await currentUserId();
  if (!userId) return { ok: false, message: "You are signed out. Please log in again." };

  const { error } = await supabase
    .from("submissions")
    .upsert({ user_id: userId, repo_url: repoUrl, demo_url: demoUrl }, { onConflict: "user_id" });
  if (error) return { ok: false, message: "Could not save your links. Try again." };

  revalidatePath("/dashboard");
  return { ok: true, message: "Project links saved." };
}
