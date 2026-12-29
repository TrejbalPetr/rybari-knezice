import { Plus } from "lucide-react";
import { getFaq } from "@/lib/content";

export default async function Faq() {
  return (
    <div className="border-t border-line">
      {(await getFaq()).map((q) => (
        <details key={q.otazka} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {q.otazka}
            <Plus size={22} aria-hidden className="shrink-0 text-deep transition-transform group-open:rotate-45" />
          </summary>
          <p className="max-w-prose pb-6 text-muted">{q.odpoved}</p>
        </details>
      ))}
    </div>
  );
}
