import type { Metadata } from "next";
import EventList from "@/components/EventList";
import PageHeader from "@/components/PageHeader";
import { getEvents, getTexts } from "@/lib/content";

export const metadata: Metadata = { title: "Akce", alternates: { canonical: "/akce" } };
export const revalidate = 3600;

export default async function EventsPage() {
  const [{ upcoming, past }, { akce: t }] = await Promise.all([getEvents(), getTexts()]);
  return (
    <>
      <PageHeader title={t.nadpis} intro={t.uvod} />
      <div className="wrap py-12 md:py-16">
        {upcoming.length ? <EventList events={upcoming} /> : <p className="wide text-xl">{t.prazdno}</p>}
        {past.length > 0 && (
          <section className="mt-16">
            <h2 className="h-section mb-6">{t.archiv}</h2>
            <EventList events={past} past />
          </section>
        )}
      </div>
    </>
  );
}
