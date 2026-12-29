import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, ADMIN_MAX_AGE, adminSecret, createToken, safeEqual } from "@/lib/adminToken";
import { getClientIp, rateLimit } from "@/lib/rateLimit";
import { isSameOrigin } from "@/lib/sameOrigin";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return fail("Neplatný požadavek.", 403);
  // Max 5 pokusů za 15 minut z jedné IP, brzda proti hádání hesla
  if (!rateLimit(`admin:${getClientIp(request)}`, 5, 15 * 60 * 1000)) {
    return fail("Příliš mnoho pokusů. Zkuste to za 15 minut.", 429);
  }

  const expected = process.env.ADMIN_PASSWORD;
  const secret = adminSecret();
  if (!expected || !secret) {
    console.error("Administrace: chybí ADMIN_PASSWORD, nebo má ADMIN_SECRET méně než 32 znaků");
    return fail("Administrace není nastavená.", 500);
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.password !== "string" || !safeEqual(body.password, expected)) {
    return fail("Špatné heslo.", 401);
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createToken(secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // strict by rozbil návrat z přihlášení přes GitHub
    maxAge: ADMIN_MAX_AGE,
    path: "/",
  });
  return response;
}
