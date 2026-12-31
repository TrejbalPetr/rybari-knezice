import Image from "next/image";
import { Fish } from "lucide-react";
import type { Catch } from "@/lib/content";
import { formatDate, formatNumber } from "@/lib/format";

/** Všechna pole kromě názvu jsou nepovinná, bez druhu ryby se ukáže název záznamu. */
export const catchName = (c: Catch) => c.species || c.title;

export const catchDetails = (c: Catch) =>
  [
    ["Rybář", c.angler],
    ["Datum", c.date && formatDate(c.date)],
    ["Způsob", c.method],
    ["Nástraha", c.bait],
  ].filter(([, v]) => v);

/** Váha a míra velkým písmem. */
export function CatchSize({ item: c, className }: { item: Catch; className: string }) {
  const values = [[c.weightKg, "kg"], [c.lengthCm, "cm"]] as const;
  if (values.every(([n]) => n === null)) return null;
  return (
    <p className={`wide flex flex-wrap items-baseline gap-x-6 ${className}`}>
      {values.map(([n, unit]) => n !== null && <span key={unit}>{formatNumber(n)}{"\u00a0"}<span className="text-xl text-accent">{unit}</span></span>)}
    </p>
  );
}

// Na telefonu stačí 56vw: displej s trojnásobnou hustotou by jinak stahoval zbytečně velkou fotku
export default function CatchCard({ item: c, onOpen }: { item: Catch; onOpen: () => void }) {
  const details = catchDetails(c);
  const hasSize = c.weightKg !== null || c.lengthCm !== null;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-br-[52px] bg-gradient-to-b from-night to-deep text-white focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-deep">
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden">
        {c.photo ? (
          <Image src={c.photo} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 56vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <Fish aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-24 text-white/35" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#002a2a] to-transparent" />
        <div className="absolute inset-x-5 bottom-3"><h3 className="brackets text-xl">{catchName(c)}</h3></div>
      </div>
      <div className="flex flex-1 flex-col gap-5 bg-gradient-to-b from-[#002a2a] to-deep px-5 pt-3 pb-7">
        <CatchSize item={c} className="text-4xl" />
        {details.length > 0 && (
          <dl className={`grid grid-cols-2 gap-x-5 gap-y-3 ${hasSize ? "border-t border-white/25 pt-4" : ""}`}>
            {details.map(([k, v]) => (
              <div key={k}><dt className="text-[0.95rem] text-[#b5dcd9]">{k}</dt><dd className="font-semibold">{v}</dd></div>
            ))}
          </dl>
        )}
      </div>
      <button type="button" onClick={onOpen} aria-label={`Zvětšit úlovek: ${catchName(c)}`} className="absolute inset-0 cursor-pointer outline-none" />
    </article>
  );
}
