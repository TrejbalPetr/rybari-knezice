import type { Metadata } from "next";
import Document from "@/components/Document";
import { getRules } from "@/lib/content";

export const metadata: Metadata = { title: "Rybářský řád", alternates: { canonical: "/rad" } };

export default async function Page() {
  return <Document {...await getRules()} />;
}
