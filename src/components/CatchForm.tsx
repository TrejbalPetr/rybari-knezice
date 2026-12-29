"use client";

import Link from "next/link";
import { useState, type FormEvent, type InputHTMLAttributes } from "react";

const MAX_SIDE = 2000;
const MAX_UPLOAD = 4 * 1024 * 1024; // Vercel přijme nejvýš 4,5 MB na požadavek

/** Fotky z mobilu mají i 10 MB, zmenšíme je proto ještě v prohlížeči. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ?? file;
  } catch {
    return file; // formát, který prohlížeč neumí, pošleme beze změny
  }
}

function Field({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-semibold">{label}{props.required && " *"}</span>
      <input className="field" {...props} />
    </label>
  );
}

export default function CatchForm({ consent, thanks }: { consent: string; thanks: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    try {
      const file = data.get("photo") as File;
      data.delete("photo");
      if (file.size > 0) {
        const photo = await shrink(file);
        if (photo.size > MAX_UPLOAD) throw new Error("Fotka je příliš velká. Zkuste ji uložit jako JPG a poslat znovu.");
        data.set("photo", photo, "ulovek.jpg");
      } else if (!String(data.get("species")).trim()) {
        throw new Error("Vyplňte aspoň druh ryby, nebo přiložte fotku.");
      }
      const res = await fetch("/api/ulovek", { method: "POST", body: data });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Odeslání se nepovedlo. Zkuste to prosím později.");
      }
      setState("done");
    } catch (err) {
      setError(err instanceof TypeError ? "Nepodařilo se připojit. Zkontrolujte internet a zkuste to znovu." : (err as Error).message);
      setState("idle");
    }
  }

  if (state === "done") {
    return <p role="status" className="tag wide max-w-2xl px-8 py-10 text-2xl">{thanks}</p>;
  }

  return (
    <form onSubmit={submit} className="grid max-w-3xl gap-10">
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="wide mb-5 text-xl">Úlovek</legend>
        <Field label="Druh ryby" name="species" maxLength={100} placeholder="např. Kapr obecný" />
        <Field label="Datum úlovku" name="date" type="date" />
        <Field label="Míra (cm)" name="length" type="number" min={1} max={400} step="0.1" inputMode="decimal" />
        <Field label="Váha (kg)" name="weight" type="number" min={0.01} max={200} step="0.01" inputMode="decimal" />
        <Field label="Způsob lovu" name="method" maxLength={100} placeholder="např. Položená" />
        <Field label="Nástraha" name="bait" maxLength={100} placeholder="např. Kukuřice" />
        <div className="sm:col-span-2"><Field label="Fotka" name="photo" type="file" accept="image/*" /></div>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block font-semibold">Poznámka</span>
          <textarea name="note" rows={4} maxLength={2000} className="field" />
        </label>
      </fieldset>
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="wide mb-5 text-xl">O vás</legend>
        <Field label="Jméno nebo přezdívka" name="name" maxLength={100} autoComplete="name" />
        <Field label="E-mail (nezveřejníme)" name="email" type="email" maxLength={200} autoComplete="email" />
        <label className="flex gap-3 sm:col-span-2">
          <input type="checkbox" name="consent" required className="mt-1 size-5 shrink-0 accent-deep" />
          <span>{consent} *</span>
        </label>
        <p className="text-muted sm:col-span-2">Jak s údaji zacházíme, popisují <Link href="/zasady" className="link">zásady ochrany osobních údajů</Link>. Povinný je jen souhlas a druh ryby nebo fotka.</p>
      </fieldset>
      {/* Past na roboty, člověk pole nevidí */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="grid justify-items-start gap-4">
        {error && <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-4 py-3 font-semibold text-red-800">{error}</p>}
        <button type="submit" disabled={state === "sending"} className="btn px-8 py-4 text-lg">{state === "sending" ? "Odesílám…" : "Odeslat úlovek"}</button>
      </div>
    </form>
  );
}
