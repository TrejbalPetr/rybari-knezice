import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import { LeadNewsCard, NewsCard } from "@/components/PhotoCard";
import { getNews, getTexts } from "@/lib/content";

export const metadata: Metadata = { title: "Aktuality", alternates: { canonical: "/aktuality" } };

export default async function NewsPage() {
  const [[first, ...rest], { aktuality: t }] = await Promise.all([getNews(), getTexts()]);
  return (
    <>
      <PageHeader title={t.nadpis} intro={t.uvod} />
      <div className="wrap grid gap-6 py-12 sm:grid-cols-2 md:py-16 lg:grid-cols-3">
        {first && <div className="grid sm:col-span-2 lg:col-span-3"><LeadNewsCard article={first} /></div>}
        {rest.map((a) => <NewsCard key={a.slug} article={a} />)}
      </div>
    </>
  );
}
