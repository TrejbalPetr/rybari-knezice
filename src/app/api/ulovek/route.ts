import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import sharp from "sharp";
import { getClientIp, rateLimit } from "@/lib/rateLimit";
import { isSameOrigin } from "@/lib/sameOrigin";

const MAX_PHOTO = 4.2 * 1024 * 1024;
const MAX_REQUEST = 4.5 * 1024 * 1024;
const MAX_PIXELS = 50_000_000; // ochrana před „obrázkovou bombou“
const FIELDS = [
  ["name", "Jméno", 100],
  ["email", "E-mail", 200],
  ["date", "Datum", 10],
  ["species", "Druh", 100],
  ["method", "Způsob lovu", 100],
  ["bait", "Nástraha", 100],
  ["length", "Míra (cm)", 10],
  ["weight", "Váha (kg)", 10],
  ["note", "Poznámka", 2000],
] as const;

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return fail("Neplatný požadavek.", 403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_REQUEST) return fail("Fotka je příliš velká.", 413);
  if (!rateLimit(`ulovek:${getClientIp(request)}`, 5, 10 * 60 * 1000)) {
    return fail("Příliš mnoho pokusů. Zkuste to za 10 minut.", 429);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Neplatný požadavek.");
  }
  if (form.get("website")) return NextResponse.json({ ok: true }); // robot

  const values: Record<string, string> = {};
  for (const [key, label, max] of FIELDS) {
    const v = form.get(key);
    values[key] = typeof v === "string" ? v.trim() : "";
    if (values[key].length > max) return fail(`Pole „${label}“ je příliš dlouhé.`);
  }
  // Pole jsou nepovinná, vyplněná ale musí dávat smysl
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return fail("Neplatný e-mail.");
  if (values.date && !/^\d{4}-\d{2}-\d{2}$/.test(values.date)) return fail("Neplatné datum.");
  if (![values.length, values.weight].every((v) => !v || Number(v) > 0)) return fail("Míra a váha musí být čísla.");
  if (form.get("consent") !== "on") return fail("Bez souhlasu úlovek nemůžeme zveřejnit.");

  const photo = form.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (!hasPhoto && !values.species) return fail("Vyplňte aspoň druh ryby, nebo přiložte fotku.");
  if (hasPhoto && photo.size > MAX_PHOTO) return fail("Fotka je příliš velká.", 413);

  // Překódování ověří, že jde opravdu o obrázek, a odstraní polohu GPS z fotky
  let jpeg: Buffer | undefined;
  try {
    if (hasPhoto) jpeg = await sharp(Buffer.from(await photo.arrayBuffer()), { limitInputPixels: MAX_PIXELS }).rotate().jpeg({ quality: 88 }).toBuffer();
  } catch {
    return fail("Fotku se nepodařilo přečíst. Zkuste ji uložit jako JPG.");
  }

  const { RESEND_API_KEY, FORM_EMAIL_TO, FORM_EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !FORM_EMAIL_TO) {
    console.error("Formulář úlovků: chybí RESEND_API_KEY nebo FORM_EMAIL_TO");
    return fail("Formulář teď nefunguje. Napište nám prosím e-mail.", 500);
  }

  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: FORM_EMAIL_FROM || "KSR Kněžice <onboarding@resend.dev>",
    to: FORM_EMAIL_TO,
    replyTo: values.email || undefined,
    subject: `Nový úlovek: ${(values.species || "ryba").replace(/[\r\n]+/g, " ")}${values.name && `, ${values.name.replace(/[\r\n]+/g, " ")}`}`,
    text: FIELDS.map(([key, label]) => `${label}: ${values[key] || "-"}`).join("\n") +
      `\n\nSouhlas se zveřejněním: ano (${new Date().toLocaleString("cs-CZ", { timeZone: "Europe/Prague" })})`,
    attachments: jpeg && [{ filename: "ulovek.jpg", content: jpeg }],
  });
  if (error) {
    console.error("Formulář úlovků:", error);
    return fail("Odeslání se nepovedlo. Zkuste to prosím později.", 500);
  }
  return NextResponse.json({ ok: true });
}
