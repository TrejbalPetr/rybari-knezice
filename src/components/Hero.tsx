"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import SmartLink from "./SmartLink";

type Slide = { obrazek: string | null; nadpis: string; text: string; tlacitko: string; odkaz: string };

const INTERVAL = 5000;
const CLONES = 2; // kopie na každé straně, díky nim se dá točit pořád dokola
const mod = (i: number, n: number) => ((i % n) + n) % n;
const subscribe = () => () => {};

export default function Hero({ slides }: { slides: Slide[] }) {
  const n = slides.length;
  const track = useRef<HTMLUListElement>(null);
  const touching = useRef(false);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const target = useRef<number | null>(null); // kam se právě jede, aby se neztratila rychlá kliknutí
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const hold = hover || focused; // myš nebo klávesnice na posuvníku

  // Server pošle jen skutečné snímky, kopie přibudou až v prohlížeči
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const extra = mounted && n > 1 ? CLONES : 0;
  const items = Array.from({ length: n + 2 * extra }, (_, k) => k - extra);

  const step = () => {
    const [a, b] = Array.from(track.current?.children ?? []) as HTMLElement[];
    return a && b ? b.offsetLeft - a.offsetLeft : 1;
  };
  const position = useCallback(() => (track.current ? Math.round(track.current.scrollLeft / step()) - extra : 0), [extra]);

  useLayoutEffect(() => {
    if (extra) track.current?.scrollTo({ left: extra * step(), behavior: "instant" });
  }, [extra]);

  /** Z kopie přeskočí na stejný skutečný snímek, okem to není vidět. */
  const normalize = useCallback(() => {
    const ul = track.current;
    const p = position();
    if (!ul || !extra || (p >= 0 && p < n)) return;
    const shift = p < 0 ? n : -n;
    ul.scrollTo({ left: ul.scrollLeft + shift * step(), behavior: "instant" });
    if (target.current !== null) target.current += shift;
  }, [extra, n, position]);

  const go = useCallback((i: number) => {
    target.current = Math.min(n - 1 + extra, Math.max(-extra, i));
    track.current?.scrollTo({ left: (target.current + extra) * step() });
  }, [extra, n]);
  const move = useCallback((by: number) => {
    normalize();
    go((target.current ?? position()) + by);
  }, [go, normalize, position]);

  const settleSoon = () => {
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      if (touching.current) return;
      target.current = null;
      normalize();
    }, 150);
  };

  useEffect(() => {
    if (!extra || !playing || hold || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => !document.hidden && !touching.current && move(1), INTERVAL);
    return () => clearInterval(timer);
  }, [active, extra, hold, move, playing]);

  const arrow = "grid size-10 cursor-pointer place-items-center rounded-full bg-accent text-ink transition-colors hover:bg-[#2fd6c5]";
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Úvodní fotky"
      className="overflow-hidden bg-band pt-0 pb-6 md:pt-6"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <ul
        ref={track}
        onScroll={() => {
          setActive(mod(position(), n));
          settleSoon();
        }}
        onTouchStart={() => { touching.current = true; target.current = null; }}
        onTouchEnd={() => { touching.current = false; settleSoon(); }}
        onTouchCancel={() => { touching.current = false; settleSoon(); }}
        className="slides relative flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth md:px-[max(8vw,calc((100vw-1200px)/2))] motion-reduce:scroll-auto"
      >
        {items.map((k) => {
          const i = mod(k, n);
          const s = slides[i];
          const clone = k !== i;
          const Heading = clone ? "p" : i === 0 ? "h1" : "h2"; // kopie nesmí přidávat nadpisy
          return (
            <li key={k} inert={clone || i !== active} aria-hidden={clone || undefined} aria-label={clone ? undefined : `${i + 1} z ${n}`} className={`relative isolate flex h-[min(74svh,560px)] w-full shrink-0 snap-center items-end md:w-[min(1200px,84vw)] overflow-hidden rounded-br-[56px] transition-opacity duration-500 md:rounded-br-[80px] ${i === active ? "" : "md:opacity-45"}`}>
              {s.obrazek && <Image src={s.obrazek} alt="" fill {...(k === 0 ? { preload: true } : { loading: "eager" as const, fetchPriority: "low" as const })} sizes="(min-width: 1430px) 1200px, (min-width: 768px) 84vw, 100vw" className="-z-20 object-cover" />}
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#001f1f]/90 via-[#001f1f]/35 to-transparent" />
              <div className="max-w-3xl p-6 pb-10 text-white md:p-12">
                <Heading className="wide text-[2.1rem] md:text-[3.4rem]">{s.nadpis}</Heading>
                {s.text && <p className="mt-3 text-lg md:text-xl">{s.text}</p>}
                {s.tlacitko && <SmartLink href={s.odkaz} className="btn mt-6">{s.tlacitko} <ArrowRight size={18} aria-hidden /></SmartLink>}
              </div>
            </li>
          );
        })}
      </ul>
      {n > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button type="button" className={arrow} aria-label="Předchozí" onClick={() => move(-1)}><ArrowLeft size={20} /></button>
          <div className="flex items-center">
            {slides.map((s, i) => (
              <button key={i} type="button" aria-label={`Zobrazit: ${s.nadpis}`} aria-current={i === active} onClick={() => go(i)} className="group cursor-pointer px-1.5 py-3">
                <span className="block h-2 w-2 rounded-full bg-[#8ba0a2] transition-all group-aria-[current=true]:w-7 group-aria-[current=true]:bg-deep" />
              </button>
            ))}
            <button type="button" aria-label={playing ? "Zastavit otáčení" : "Spustit otáčení"} onClick={() => setPlaying(!playing)} className="ml-1 cursor-pointer p-2 text-muted hover:text-ink motion-reduce:hidden">
              {playing ? <Pause size={16} fill="currentColor" strokeWidth={0} /> : <Play size={16} fill="currentColor" strokeWidth={0} />}
            </button>
          </div>
          <button type="button" className={arrow} aria-label="Další" onClick={() => move(1)}><ArrowRight size={20} /></button>
        </div>
      )}
    </section>
  );
}
