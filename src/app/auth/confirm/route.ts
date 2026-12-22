import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const allowedTypes: EmailOtpType[] = ["email", "signup", "magiclink", "recovery", "invite", "email_change"];

function getSafeDestination(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("next");
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "/account";

  try {
    const destination = new URL(raw, request.nextUrl.origin);
    if (destination.origin !== request.nextUrl.origin) return "/account";
    return destination.pathname + destination.search + destination.hash;
  } catch {
    return "/account";
  }
}

export async function GET(request: NextRequest) {
  const destination = getSafeDestination(request);
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const supabase = await createClient();

  let verificationError: { message: string } | null = null;

  // Standard Supabase confirmation links return an authorization code.
  // Custom token-hash templates return token_hash plus type.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    verificationError = error;
  } else if (tokenHash && type && allowedTypes.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    verificationError = error;
  } else {
    verificationError = { message: "Missing or invalid confirmation credentials." };
  }

  const target = new URL(verificationError ? "/login" : destination, request.nextUrl.origin);
  if (verificationError) {
    target.searchParams.set("error", code || tokenHash ? "verification-failed" : "invalid-link");
  }
  return NextResponse.redirect(target);
}
