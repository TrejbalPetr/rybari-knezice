import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE, adminSecret, isValidToken } from "@/lib/adminToken";

// Administrace jen pro přihlášené
export function proxy(request: NextRequest) {
  // Na vlastním počítači bez nastaveného hesla je administrace otevřená
  if (process.env.NODE_ENV === "development" && !process.env.ADMIN_SECRET) return NextResponse.next();

  const secret = adminSecret();
  if (secret && isValidToken(request.cookies.get(ADMIN_COOKIE)?.value, secret)) return NextResponse.next();

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Přihlaste se." }, { status: 401 });
  }
  const loginUrl = new URL("/admin-login", request.url);
  loginUrl.searchParams.set("from", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/keystatic/:path*", "/api/keystatic/:path*"],
};
