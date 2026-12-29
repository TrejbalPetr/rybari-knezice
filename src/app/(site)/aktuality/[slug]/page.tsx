import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Downloads from "@/components/Downloads";
import Markdown from "@/components/Markdown";
import { NewsCard } from "@/components/PhotoCard";
import { getNews } from "@/lib/content";
import { formatDate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getNews()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = (await getNews()).find((x) => x.slug === slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/aktuality/${slug}` },
    openGraph: { type: "article", title: a.title, description: a.excerpt, publishedTime: a.date, images: a.coverImage ? [a.coverImage] : undefined },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const all = await getNews();
  const a = all.find((x) => x.slug === slug);
  if (!a) notFound();
  const others = all.filter((x) => x.slug !== slug).slice(0, 3);
  const gallery = a.galerie.filter((g) => g.foto);

  return (
    <>
      <article>
        <div className="bg-band">
          <div className="wrap grid items-center gap-8 py-10 md:py-14 lg:grid-cols-2 lg:gap-14">
            <div className={a.coverImage ? "" : "lg:col-span-2"}>
              <Link href="/aktuality" className="link">Zpět na aktuality</Link>
              <h1 className="mt-6 text-3xl md:text-[2.75rem]">{a.title}</h1>
              <p className="mt-4 text-muted">{formatDate(a.date)}</p>
              <p className="mt-4 text-xl">{a.excerpt}</p>
            </div>
            {a.coverImage && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-br-[64px]">
                <Image src={a.coverImage} alt="" fill preload sizes="(min-width: 1024px) 570px, 100vw" className="object-cover" />
              </div>
            )}
          </div>
        </div>
        <div className="wrap py-12 md:py-16">
          <Markdown>{await a.body()}</Markdown>
          <Downloads files={a.soubory} />
          {gallery.length > 0 && (
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((g) => (
                <li key={g.foto}>
                  <a href={g.foto!} target="_blank" className="relative block aspect-[4/3] overflow-hidden rounded-br-[28px]">
                    <Image src={g.foto!} alt={g.popis || "Fotka z galerie"} fill sizes="(min-width: 1024px) 390px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                  </a>
                  {g.popis && <p className="mt-2 text-muted">{g.popis}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>
      {others.length > 0 && (
        <section className="wrap section border-t border-line">
          <h2 className="h-section mb-8">Další aktuality</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{others.map((o) => <NewsCard key={o.slug} article={o} />)}</div>
        </section>
      )}
    </>
  );
}
