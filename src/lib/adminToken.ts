import { createHmac, timingSafeEqual } from "crypto";

export const ADMIN_COOKIE = "admin_token";
export const ADMIN_MAX_AGE = 60 * 60 * 24 * 7; // 7 dní
const MIN_SECRET = 32;

/** Tajný klíč; příliš krátký bereme, jako by chyběl. */
export function adminSecret(): string | null {
  const secret = process.env.ADMIN_SECRET;
  return secret && secret.length >= MIN_SECRET ? secret : null;
}

const sign = (payload: string, secret: string) => createHmac("sha256", secret).update(payload).digest("hex");

export function safeEqual(a: string, b: string): boolean {
  // Otisky mají vždy stejnou délku, porovnání tak neprozradí ani délku hesla
  const hash = (v: string) => createHmac("sha256", "compare").update(v).digest();
  return timingSafeEqual(hash(a), hash(b));
}

/** Cookie obsahuje jen podepsaný čas vypršení, ne samotný klíč. */
export function createToken(secret: string): string {
  const expires = String(Date.now() + ADMIN_MAX_AGE * 1000);
  return `${expires}.${sign(expires, secret)}`;
}

export function isValidToken(token: string | undefined, secret: string): boolean {
  const [expires, signature] = token?.split(".") ?? [];
  return Boolean(expires && signature) && safeEqual(signature, sign(expires, secret)) && Number(expires) > Date.now();
}
