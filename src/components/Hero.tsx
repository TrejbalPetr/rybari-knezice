"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import SmartLink from "./SmartLink";

type Slide = { obrazek: string | null; nadpis: string; text: string; tlacitko: string; odkaz: string };

export default function Hero({ slides }: { slides: Slide[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const last = slides.length - 1;

  const step = () => {
    const [a, b] = Array.from(track.current?.children ?? []) as HTMLElement[];
    return a && b ? b.offsetLeft - a.offsetLeft : 1;
  };
  const go = (i: number) => track.current?.scrollTo({ left: Math.min(last, Math.max(0, i)) * step() });

  const arrow = "grid size-10 cursor-pointer place-items-center rounded-full bg-accent text-ink transition-colors hover:bg-[#2fd6c5] disabled:cursor-default disabled:bg-[#cbd8d9] disabled:text-[#5f7578]";
  return (
    <section aria-roledescription="carousel" aria-label="Úvodní fotky" className="overflow-hidden bg-band pt-0 pb-6 md:pt-6">
      <ul
        ref={track}
        onScroll={(e) => setActive(Math.round(e.currentTarget.scrollLeft / step()))}
        className="slides flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth md:px-[max(8vw,calc((100vw-1200px)/2))] motion-reduce:scroll-auto"
      >
        {slides.map((s, i) => {
          const Heading = i === 0 ? "h1" : "h2";
          return (
            <li key={i} inert={i !== active} aria-label={`${i + 1} z ${slides.length}`} className={`relative isolate flex h-[min(74svh,560px)] w-full shrink-0 md:w-[min(1200px,84vw)] snap-center items-end overflow-hidden rounded-br-[56px] transition-opacity duration-500 md:rounded-br-[80px] ${i === active ? "" : "md:opacity-45"}`}>
              {s.obrazek && <Image src={s.obrazek} alt="" fill preload={i === 0} sizes="(min-width: 1430px) 1200px, (min-width: 768px) 84vw, 100vw" className="-z-20 object-cover" />}
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#001f1f]/90 via-[#001f1f]/35 to-transparent" />
              <div className="max-w-3xl p-6 pb-10 text-white md:p-12">
                <Heading className="text-[2.1rem] md:text-[3.4rem]">{s.nadpis}</Heading>
                {s.text && <p className="mt-3 text-lg md:text-xl">{s.text}</p>}
                {s.tlacitko && <SmartLink href={s.odkaz} className="btn mt-6">{s.tlacitko} <ArrowRight size={18} aria-hidden /></SmartLink>}
              </div>
            </li>
          );
        })}
      </ul>
      {last > 0 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button type="button" className={arrow} aria-label="Předchozí" disabled={active === 0} onClick={() => go(active - 1)}><ArrowLeft size={20} /></button>
          <div className="flex">
            {slides.map((s, i) => (
              <button key={i} type="button" aria-label={`Zobrazit: ${s.nadpis}`} aria-current={i === active} onClick={() => go(i)} className="group cursor-pointer px-1.5 py-3">
                <span className="block h-2 w-2 rounded-full bg-[#8ba0a2] transition-all group-aria-[current=true]:w-7 group-aria-[current=true]:bg-deep" />
              </button>
            ))}
          </div>
          <button type="button" className={arrow} aria-label="Další" disabled={active === last} onClick={() => go(active + 1)}><ArrowRight size={20} /></button>
        </div>
      )}
    </section>
  );
}
