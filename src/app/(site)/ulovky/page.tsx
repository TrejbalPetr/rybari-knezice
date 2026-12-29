import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CatchGallery from "@/components/CatchGallery";
import CatchInvite from "@/components/CatchInvite";
import PageHeader from "@/components/PageHeader";
import { getCatches, getHome, getTexts } from "@/lib/content";

export const metadata: Metadata = { title: "Úlovky", alternates: { canonical: "/ulovky" } };

export default async function CatchesPage() {
  const [catches, { ulovky: t }, home] = await Promise.all([getCatches(), getTexts(), getHome()]);
  return (
    <>
      <PageHeader title={t.nadpis} intro={t.uvod}>
        <Link href="/formular" className="btn">Poslat úlovek <ArrowRight size={18} aria-hidden /></Link>
      </PageHeader>
      <div className="wrap py-12 md:py-16">
        <CatchGallery catches={catches} />
        <div className="mt-12 border-t border-line pt-8"><CatchInvite text={home.ulovkyVyzva} /></div>
      </div>
    </>
  );
}
