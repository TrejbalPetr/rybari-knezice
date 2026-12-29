import Markdown from "./Markdown";
import PageHeader from "./PageHeader";
import { slugify } from "@/lib/format";

/** Dlouhý text s obsahem po straně: řád, zásady, podmínky. */
export default function Document({ title, subtitle, body }: { title: string; subtitle: string; body: string }) {
  const headings = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1].replace(/\\(.)/g, "$1").trim());
  return (
    <>
      <PageHeader title={title} intro={subtitle} />
      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-10 py-12 lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-16 lg:py-16">
        <nav aria-label="Obsah stránky" className="no-print lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto">
          <ul className="border-l-[3px] border-line">
            {headings.map((h) => (
              <li key={h}><a href={`#${slugify(h)}`} className="-ml-[3px] block border-l-[3px] border-transparent py-1.5 pl-4 text-[0.95rem] leading-snug text-muted hover:border-accent hover:text-ink">{h}</a></li>
            ))}
          </ul>
        </nav>
        <Markdown>{body}</Markdown>
      </div>
    </>
  );
}
