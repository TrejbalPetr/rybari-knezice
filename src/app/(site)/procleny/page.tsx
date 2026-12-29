import type { Metadata } from "next";
import Downloads from "@/components/Downloads";
import Markdown from "@/components/Markdown";
import Occupancy from "@/components/Occupancy";
import PageHeader from "@/components/PageHeader";
import { getMembersItems, getOccupancy, getTexts } from "@/lib/content";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Pro členy", alternates: { canonical: "/procleny" } };
export const revalidate = 3600; // v kalendáři je zvýrazněný dnešek

// Stránka není chráněná heslem a repozitář je veřejný: nic interního sem nepatří.
export default async function MembersPage() {
  const [items, { proCleny: t }, cottage] = await Promise.all([getMembersItems(), getTexts(), getOccupancy()]);
  return (
    <>
      <PageHeader title={t.nadpis} intro={t.uvod} />
      <div className="wrap py-6 md:py-10">
        {items.length === 0 && <p className="py-6 text-lg">{t.prazdno}</p>}
        {items.map((i) => (
          <article key={i.slug} id={i.slug} className="grid gap-x-16 gap-y-4 border-b border-line py-10 last:border-0 lg:grid-cols-[320px_1fr]">
            <div><h2 className="text-2xl">{i.title}</h2><p className="mt-2 text-muted">Aktualizováno {formatDate(i.date)}</p></div>
            <div><Markdown>{i.body}</Markdown><Downloads files={i.soubory} /></div>
          </article>
        ))}
      </div>
      <section id="obsazenost-chalupy" className="border-t border-line">
        <div className="wrap section">
          <h2 className="h-section">{cottage.title}</h2>
          {cottage.intro && <p className="mt-3 mb-8 max-w-2xl text-lg text-muted">{cottage.intro}</p>}
          <Occupancy booked={cottage.booked} events={cottage.events} today={cottage.today} />
        </div>
      </section>
    </>
  );
}
