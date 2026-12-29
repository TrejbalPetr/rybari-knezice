import type { NextRequest } from "next/server";

/** Požadavek poslala stránka tohoto webu, ne cizí web. */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}
