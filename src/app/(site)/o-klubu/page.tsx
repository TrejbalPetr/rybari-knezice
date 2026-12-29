import type { Metadata } from "next";
import Image from "next/image";
import BoardList from "@/components/BoardList";
import PageHeader from "@/components/PageHeader";
import { getAbout } from "@/lib/content";
import { slugify } from "@/lib/format";

export const metadata: Metadata = { title: "O klubu", alternates: { canonical: "/o-klubu" } };

export default async function AboutPage() {
  const about = await getAbout();
  return (
    <>
      <PageHeader title={about.nadpis} intro={about.uvod} />
      <div className="wrap grid gap-16 py-14 md:gap-24 md:py-20">
        {about.sekce.map((s, i) => (
          <section key={s.nadpis} id={slugify(s.nadpis)} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            {s.obrazek && (
              <div className={`relative aspect-[4/3] overflow-hidden rounded-br-[64px] ${i % 2 ? "lg:order-2" : ""}`}>
                <Image src={s.obrazek} alt={s.popisObrazku} fill sizes="(min-width: 1024px) 570px, 100vw" className="object-cover" />
              </div>
            )}
            <div className="max-w-prose">
              <h2 className="text-3xl md:text-4xl">{s.nadpis}</h2>
              {s.text.split(/\n\s*\n|\n/).filter(Boolean).map((p, n) => <p key={n} className="mt-4 text-lg">{p}</p>)}
            </div>
          </section>
        ))}
      </div>
      <section className="section bg-band">
        <div className="wrap"><h2 className="h-section mb-8">{about.vyborNadpis}</h2><BoardList /></div>
      </section>
    </>
  );
}
