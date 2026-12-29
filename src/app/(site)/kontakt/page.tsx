import type { Metadata } from "next";
import BoardList from "@/components/BoardList";
import ContactDetails from "@/components/ContactDetails";
import PageHeader from "@/components/PageHeader";
import { getAbout, getContact, getTexts } from "@/lib/content";

export const metadata: Metadata = { title: "Kontakt", alternates: { canonical: "/kontakt" } };

export default async function ContactPage() {
  const [{ adresa, mesto, spolek }, { kontakt: t }, about] = await Promise.all([getContact(), getTexts(), getAbout()]);
  const rows = [
    ["Název", spolek.nazev],
    ["Právní forma", spolek.forma],
    ["Sídlo", `${adresa}, ${mesto}`],
    ["IČO", spolek.ico],
    ["Zápis", spolek.zapis],
    ["Vznik", spolek.vznik],
    ["Datová schránka", spolek.datovaSchranka],
    ["Číslo účtu", spolek.ucet],
  ].filter(([, v]) => v);
  return (
    <>
      <PageHeader title={t.nadpis} intro={t.uvod} />
      <div className="wrap section grid gap-14 lg:grid-cols-2 lg:gap-20">
        <section><h2 className="h-section mb-6">Kde nás najdete</h2><ContactDetails /></section>
        <section>
          <h2 className="h-section mb-6">Údaje spolku</h2>
          <dl className="border-t border-line">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-x-4 border-b border-line py-3 sm:grid-cols-[150px_1fr]"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>
            ))}
          </dl>
        </section>
      </div>
      <section className="section bg-band">
        <div className="wrap"><h2 className="h-section mb-8">{about.vyborNadpis}</h2><BoardList /></div>
      </section>
    </>
  );
}
