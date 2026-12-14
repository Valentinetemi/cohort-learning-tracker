import { LoginForm } from "./LoginForm";

const ERRORS: Record<string, string> = {
  auth: "That link is invalid or has expired. Please log in or sign up again.",
  profile: "We couldn't find your profile. Please contact your coach.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return <LoginForm initialError={error ? ERRORS[error] : undefined} />;
}
