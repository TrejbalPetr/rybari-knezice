import type { Metadata } from "next";
import CatchForm from "@/components/CatchForm";
import PageHeader from "@/components/PageHeader";
import { getTexts } from "@/lib/content";

export const metadata: Metadata = { title: "Pochlubte se úlovkem", alternates: { canonical: "/formular" } };

export default async function FormPage() {
  const { formular: t } = await getTexts();
  return (
    <>
      <PageHeader title={t.nadpis} intro={t.uvod} />
      <div className="wrap py-12 md:py-16"><CatchForm consent={t.souhlas} thanks={t.dekujeme} /></div>
    </>
  );
}
