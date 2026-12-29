import Link from "next/link";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 p-6 text-center">
      <Logo className="h-24 w-auto" />
      <h1 className="text-3xl font-semibold">Tady nic nebere</h1>
      <p className="text-muted">Stránka neexistuje nebo se přesunula.</p>
      <Link href="/" className="btn">Na hlavní stránku</Link>
    </main>
  );
}
