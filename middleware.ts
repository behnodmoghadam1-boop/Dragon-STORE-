import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { isVaultPublicOriginConfigured } from "@/lib/vault/config";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isVaultRoute = pathname === "/owner/vault" || pathname.startsWith("/owner/vault/");

  // Hide the Vault before the parent Owner layout can redirect unauthenticated
  // visitors to the login page. Keep all other protected routes unchanged.
  if (isVaultRoute && !isVaultPublicOriginConfigured()) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
