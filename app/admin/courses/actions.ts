"use server";

import { revalidatePath } from "next/cache";
import { adminClientOrNull } from "@/lib/auth";
import { STAGES } from "@/lib/constants";
import { cleanUrl } from "@/lib/format";
import type { ActionState, Stage } from "@/lib/types";

type Supabase = NonNullable<Awaited<ReturnType<typeof adminClientOrNull>>>["supabase"];

function readCourse(formData: FormData) {
  const stage = String(formData.get("stage") ?? "") as Stage;
  const title = String(formData.get("title") ?? "").trim();
  const url = cleanUrl(formData.get("url"));
  if (!STAGES.some((s) => s.id === stage)) return { error: "Pick a stage." } as const;
  if (!title) return { error: "Title is required." } as const;
  if (url === "invalid") return { error: "Link must start with http:// or https:// (or leave it empty)." } as const;
  return {
    data: {
      stage,
      title,
      description: String(formData.get("description") ?? "").trim(),
      provider: String(formData.get("provider") ?? "").trim(),
      estimated_time: String(formData.get("estimated_time") ?? "").trim(),
      url,
      is_optional: formData.get("is_optional") === "on",
    },
  } as const;
}

async function nextPosition(supabase: Supabase, stage: Stage) {
  const { data } = await supabase
    .from("courses")
    .select("position")
    .eq("stage", stage)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.position ?? 0) + 1;
}

function done() {
  revalidatePath("/admin", "layout");
  revalidatePath("/dashboard");
}

export async function createCourse(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await adminClientOrNull();
  if (!admin) return { ok: false, message: "Admins only." };
  const parsed = readCourse(formData);
  if ("error" in parsed) return { ok: false, message: parsed.error! };

  const position = await nextPosition(admin.supabase, parsed.data.stage);
  const { error } = await admin.supabase.from("courses").insert({ ...parsed.data, position });
  if (error) return { ok: false, message: error.message };
  done();
  return { ok: true, message: `Added “${parsed.data.title}”.` };
}

export async function updateCourse(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await adminClientOrNull();
  if (!admin) return { ok: false, message: "Admins only." };
  const id = String(formData.get("id") ?? "");
  const parsed = readCourse(formData);
  if ("error" in parsed) return { ok: false, message: parsed.error! };

  const { data: existing } = await admin.supabase.from("courses").select("stage").eq("id", id).single();
  if (!existing) return { ok: false, message: "Course not found." };

  // Moving to another stage puts the course at the end of that stage.
  const extra =
    existing.stage !== parsed.data.stage ? { position: await nextPosition(admin.supabase, parsed.data.stage) } : {};
  const { error } = await admin.supabase.from("courses").update({ ...parsed.data, ...extra }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  done();
  return { ok: true, message: "Saved." };
}

export async function deleteCourse(formData: FormData) {
  const admin = await adminClientOrNull();
  if (!admin) return;
  await admin.supabase.from("courses").delete().eq("id", String(formData.get("id") ?? ""));
  done();
}

/** Swap a course with its neighbour in the same stage, then renumber that stage 1..n. */
export async function moveCourse(formData: FormData) {
  const admin = await adminClientOrNull();
  if (!admin) return;
  const id = String(formData.get("id") ?? "");
  const direction = formData.get("direction") === "up" ? -1 : 1;

  const { data: course } = await admin.supabase.from("courses").select("stage").eq("id", id).single();
  if (!course) return;
  const { data: siblings } = await admin.supabase
    .from("courses")
    .select("id")
    .eq("stage", course.stage)
    .order("position")
    .order("created_at");
  if (!siblings) return;

  const ids = siblings.map((s) => s.id);
  const from = ids.indexOf(id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];

  await Promise.all(
    ids.map((courseId, i) => admin.supabase.from("courses").update({ position: i + 1 }).eq("id", courseId)),
  );
  done();
}
