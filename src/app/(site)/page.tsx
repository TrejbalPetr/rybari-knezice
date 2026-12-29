import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, Ticket } from "lucide-react";
import CatchRow from "@/components/CatchRow";
import ContactDetails from "@/components/ContactDetails";
import EventList from "@/components/EventList";
import Faq from "@/components/Faq";
import Hero from "@/components/Hero";
import PhotoCard, { LeadNewsCard, NewsCard } from "@/components/PhotoCard";
import SectionHead from "@/components/SectionHead";
import { getAbout, getCatches, getContact, getEvents, getFishingHours, getHome, getNews, getSettings, getTexts } from "@/lib/content";
import { formatRange, slugify } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600; // doba lovu a proběhlé akce se mění samy

export default async function HomePage() {
  const [home, about, news, events, catches, hours, texts, contact, settings] = await Promise.all([
    getHome(), getAbout(), getNews(), getEvents(), getCatches(), getFishingHours(), getTexts(), getContact(), getSettings(),
  ]);
  const [first, ...rest] = news;
  const next = events.upcoming[0];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsClub",
    name: contact.spolek.nazev,
    url: SITE_URL,
    telephone: contact.telefon,
    email: contact.email,
    identifier: contact.spolek.ico,
    description: settings.popis,
    address: `${contact.adresa}, ${contact.mesto}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero slides={[...home.slidy]} />

      <section className="wrap section">
        <SectionHead title={home.aktualityNadpis} href="/aktuality" action="Všechny aktuality" />
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          {first && <LeadNewsCard article={first} />}
          <aside className="flex flex-col rounded-br-[44px] bg-band p-6 md:p-8">
            <h3 className="text-xl">{home.dnesNadpis}</h3>
            <dl className="mt-5 grid flex-1 content-start gap-5">
              <div className="flex gap-4">
                <Clock aria-hidden className="mt-1 shrink-0 text-deep" />
                <div><dt className="text-muted">Doba lovu tento měsíc</dt><dd className="wide text-xl">{hours}</dd></div>
              </div>
              <div className="flex gap-4">
                <CalendarDays aria-hidden className="mt-1 shrink-0 text-deep" />
                <div>
                  <dt className="text-muted">Nejbližší akce</dt>
                  <dd className="font-semibold">{next ? <>{next.title}<br />{formatRange(next.date, next.dateEnd)}</> : texts.akce.prazdno}</dd>
                </div>
              </div>
              <div className="flex gap-4">
                <Ticket aria-hidden className="mt-1 shrink-0 text-deep" />
                <div><dt className="text-muted">Povolenky</dt><dd><Link href="/#dotazy" className="link">Kdo je může získat</Link></dd></div>
              </div>
            </dl>
            <Link href="/rad" className="btn mt-7 self-start">Rybářský řád <ArrowRight size={18} aria-hidden /></Link>
          </aside>
        </div>
        {rest.length > 0 && (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.slice(0, 3).map((a) => <NewsCard key={a.slug} article={a} />)}
          </div>
        )}
      </section>

      {events.upcoming.length > 0 && (
        <section className="wrap section pt-0 md:pt-0">
          <SectionHead title={home.akceNadpis} href="/akce" action="Všechny akce" />
          <EventList events={events.upcoming.slice(0, 4)} />
        </section>
      )}

      {catches.length > 0 && (
        <section id="ulovky" className="section bg-band">
          <div className="wrap">
            <SectionHead title={home.ulovkyNadpis} href="/ulovky" action="Všechny úlovky" />
            <CatchRow catches={catches.slice(0, 9)} invite={home.ulovkyVyzva} />
          </div>
        </section>
      )}

      <section id="oklubu" className="wrap section">
        <SectionHead title={home.klubNadpis} href="/o-klubu" action="Více o klubu" />
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <p className="max-w-prose text-lg">{home.klubText}</p>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4 lg:grid-cols-2">
            {home.cisla.map((n) => (
              <div key={n.popis} className="flex flex-col-reverse border-l-[3px] border-accent pl-4">
                <dt className="text-muted">{n.popis}</dt><dd className="wide text-4xl">{n.hodnota}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {about.sekce.filter((x) => x.naHlavni).map((x) => (
            <PhotoCard key={x.nadpis} href={`/o-klubu#${slugify(x.nadpis)}`} image={x.obrazek} title={x.nadpis} />
          ))}
        </div>
      </section>

      <section className="border-t border-line">
        <div className="wrap section grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div id="dotazy">
            <h2 className="h-section mb-6">{home.dotazyNadpis}</h2>
            <Faq />
          </div>
          <div id="kontakt">
            <h2 className="h-section mb-6">{home.kontaktNadpis}</h2>
            <ContactDetails />
          </div>
        </div>
      </section>
    </>
  );
}
