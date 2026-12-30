import Link from "next/link";
import Logo from "./Logo";
import SmartLink from "./SmartLink";
import { getContact, getSettings, pragueToday } from "@/lib/content";
import { telHref } from "@/lib/format";

export default async function Footer() {
  const [c, s] = await Promise.all([getContact(), getSettings()]);
  const a = "hover:text-accent hover:underline";
  return (
    <footer className="border-t-[3px] border-accent bg-night text-white">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.6fr]">
        <div>
          <Link href="/" aria-label={`${s.nazev}, hlavní stránka`} className="inline-block transition-colors hover:text-accent">
            <Logo className="h-20 w-auto" />
            <span className="wide mt-4 block max-w-[14rem] text-lg leading-tight">{s.nazev}</span>
          </Link>
          {s.socialniSite.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-4">
              {s.socialniSite.map((x) => x.odkaz && <li key={x.odkaz}><SmartLink href={x.odkaz} className={a}>{x.nazev}</SmartLink></li>)}
            </ul>
          )}
        </div>
        <nav aria-label="Menu v patičce">
          <ul className="grid gap-2">
            {s.menu.map((n) => <li key={n.odkaz}><SmartLink href={n.odkaz} className={a}>{n.text}</SmartLink></li>)}
          </ul>
        </nav>
        <address className="grid content-start gap-2 not-italic">
          <p>{c.adresa}, {c.mesto}</p>
          <p><a href={telHref(c.telefon)} className={a}>{c.telefon}</a></p>
          <p><a href={`mailto:${c.email}`} className={a}>{c.email}</a></p>
          <p className="mt-3 text-[#b5cfcf]">{c.spolek.nazev}, {c.spolek.forma}, IČO {c.spolek.ico}. {c.spolek.zapis}.</p>
        </address>
      </div>
      <div className="border-t border-white/20">
        <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 py-5 text-[0.95rem] text-[#b5cfcf]">
          <p>© {pragueToday().slice(0, 4)} {s.paticka}</p>
          <p className="flex flex-wrap gap-x-6 gap-y-1">
            <Link href="/zasady" className={a}>Ochrana osobních údajů</Link>
            <Link href="/podminky" className={a}>Podmínky používání</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
