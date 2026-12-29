"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Logo from "@/components/Logo";

function LoginForm() {
  const from = useSearchParams().get("from") ?? "";
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password");
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin-auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    if (res?.ok) {
      // Jen do administrace, nikdy na cizí web
      window.location.assign(/^\/keystatic(\/|$)/.test(from) ? from : "/keystatic");
      return;
    }
    const body = await res?.json().catch(() => null);
    setError(body?.error ?? "Přihlášení se nepovedlo.");
    setLoading(false);
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-5">
      <Logo className="mx-auto h-20 w-auto" />
      <h1 className="text-center text-2xl font-semibold">Administrace webu</h1>
      <label>
        <span className="mb-1.5 block font-medium">Heslo</span>
        <input name="password" type="password" required autoFocus autoComplete="current-password" className="field" />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="btn" disabled={loading}>{loading ? "Ověřuji…" : "Přihlásit"}</button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Suspense><LoginForm /></Suspense>
    </main>
  );
}
