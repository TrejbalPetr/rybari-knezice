import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function SectionHead({ title, href, action }: { title: string; href?: string; action?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h2 className="h-section">{title}</h2>
      {href && <Link href={href} className="link inline-flex items-center gap-2 text-lg">{action} <ArrowRight size={18} aria-hidden /></Link>}
    </div>
  );
}
