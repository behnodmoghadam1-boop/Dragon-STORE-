import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const allowedTypes: EmailOtpType[] = ["email", "signup", "magiclink", "recovery", "invite", "email_change"];

export async function GET(request: NextRequest) {
  const url = request.nextUrl.clone();
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const next = url.searchParams.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";

  if (!tokenHash || !type || !allowedTypes.includes(type)) {
    url.pathname = "/login"; url.search = ""; url.searchParams.set("error", "invalid-link");
    return NextResponse.redirect(url);
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  url.pathname = error ? "/login" : safeNext; url.search = "";
  if (error) url.searchParams.set("error", "verification-failed");
  return NextResponse.redirect(url);
}
