"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { ok: false, message: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return {
      ok: false,
      message:
        error.code === "email_not_confirmed"
          ? "Please confirm your email first. Check your inbox for the link."
          : "Incorrect email or password.",
    };
  }
  redirect("/dashboard");
}

export async function signup(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const matric = String(formData.get("matric_number") ?? "").trim().toUpperCase();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!fullName || !matric || !email || !password) {
    return { ok: false, message: "All fields are required." };
  }
  if (fullName.length > 120 || matric.length > 40) {
    return { ok: false, message: "Name or matric number is too long." };
  }
  if (password.length < 8) {
    return { ok: false, message: "Password must be at least 8 characters." };
  }

  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, matric_number: matric },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    // The profiles trigger fails when the matric number is already taken.
    if (/database error/i.test(error.message)) {
      return { ok: false, message: "That matric number is already registered." };
    }
    return { ok: false, message: error.message };
  }

  // Email confirmation disabled → a session exists and we can go straight in.
  if (data.session) redirect("/dashboard");

  return {
    ok: true,
    message: "Account created! Check your email for a confirmation link, then log in.",
  };
}
