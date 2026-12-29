import type { Metadata } from "next";
import Document from "@/components/Document";
import { getLegal } from "@/lib/content";

export const metadata: Metadata = { title: "Ochrana osobních údajů", alternates: { canonical: "/zasady" } };

export default async function Page() {
  return <Document {...await getLegal("zasady")} />;
}
