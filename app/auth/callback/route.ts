import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Handles the link in Supabase confirmation emails (PKCE code or token hash). */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  // Supabase sends ?error=… when the link itself was expired or already used.
  if (searchParams.get("error")) {
    return NextResponse.redirect(`${origin}/login?error=auth`);
  }

  const supabase = await createClient();

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    return NextResponse.redirect(`${origin}${error ? "/login?error=auth" : "/dashboard"}`);
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/dashboard`);
    // Supabase only issues a code after verifying the email, so the account is
    // confirmed. The exchange fails when the link opens in a different browser
    // (or an email app's built-in browser) from the one used to sign up.
    return NextResponse.redirect(`${origin}/login?notice=confirmed`);
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
