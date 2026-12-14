"use server";

import { revalidatePath } from "next/cache";
import { adminClientOrNull } from "@/lib/auth";
import type { ActionState } from "@/lib/types";

function done() {
  revalidatePath("/admin/announcements");
  revalidatePath("/dashboard");
}

export async function postAnnouncement(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await adminClientOrNull();
  if (!admin) return { ok: false, message: "Admins only." };
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!title) return { ok: false, message: "Title is required." };

  const { error } = await admin.supabase
    .from("announcements")
    .insert({ title, body, created_by: admin.userId });
  if (error) return { ok: false, message: error.message };
  done();
  return { ok: true, message: "Announcement posted." };
}

export async function deleteAnnouncement(formData: FormData) {
  const admin = await adminClientOrNull();
  if (!admin) return;
  await admin.supabase.from("announcements").delete().eq("id", String(formData.get("id") ?? ""));
  done();
}

export async function saveCheckin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await adminClientOrNull();
  if (!admin) return { ok: false, message: "Admins only." };

  const clear = formData.get("clear") === "1";
  // The browser converts the local date-time to an ISO string before submitting.
  const iso = String(formData.get("next_checkin_iso") ?? "");
  const details = String(formData.get("checkin_details") ?? "").trim();
  if (!clear && (!iso || Number.isNaN(Date.parse(iso)))) {
    return { ok: false, message: "Pick a date and time." };
  }

  const { error } = await admin.supabase
    .from("app_settings")
    .update(clear ? { next_checkin_at: null, checkin_details: "" } : { next_checkin_at: iso, checkin_details: details })
    .eq("id", 1);
  if (error) return { ok: false, message: error.message };
  done();
  return { ok: true, message: clear ? "Check-in cleared." : "Next check-in saved." };
}
