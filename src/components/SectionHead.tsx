import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function SectionHead({ title, href, action }: { title: string; href?: string; action?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <h2 className="h-section">{title}</h2>
      {href && (
        <Link href={href} className="group inline-flex items-center gap-3 font-semibold transition-colors hover:text-deep">
          {action}
          <span aria-hidden className="grid size-9 place-items-center rounded-full bg-accent text-ink transition-transform group-hover:translate-x-1"><ArrowRight size={18} /></span>
        </Link>
      )}
    </div>
  );
}
