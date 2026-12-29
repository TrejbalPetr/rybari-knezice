import type { Metadata } from "next";
import Document from "@/components/Document";
import { getLegal } from "@/lib/content";

export const metadata: Metadata = { title: "Podmínky používání", alternates: { canonical: "/podminky" } };

export default async function Page() {
  return <Document {...await getLegal("podminky")} />;
}
