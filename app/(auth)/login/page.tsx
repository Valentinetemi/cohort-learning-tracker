import type { ActionState } from "@/lib/types";
import { LoginForm } from "./LoginForm";

const ERRORS: Record<string, string> = {
  auth: "That link is invalid or has expired. Please log in or sign up again.",
  profile: "We couldn't find your profile. Please contact your coach.",
};

const NOTICES: Record<string, string> = {
  confirmed: "Your email is confirmed. Log in to continue.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const { error, notice } = await searchParams;
  const initialState: ActionState =
    error && ERRORS[error]
      ? { ok: false, message: ERRORS[error] }
      : notice && NOTICES[notice]
        ? { ok: true, message: NOTICES[notice] }
        : null;
  return <LoginForm initialState={initialState} />;
}
