"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera } from "lucide-react";
import type { Catch } from "@/lib/content";
import CatchCard from "./CatchCard";
import CatchDialog from "./CatchDialog";
import CatchInvite from "./CatchInvite";

const ITEM = "w-[84%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]";

/** Pás úlovků na hlavní stránce: tři vedle sebe, dál se posouvá. */
export default function CatchRow({ catches, invite }: { catches: Catch[]; invite: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const full = catches.length > 2; // jinak volné místo vyplní karta s výzvou
  const move = (direction: number) => track.current?.scrollBy({ left: direction * track.current.clientWidth });
  const arrow = "grid size-11 cursor-pointer place-items-center rounded-full bg-accent text-ink transition-colors hover:bg-[#2fd6c5]";

  return (
    <>
      <ul ref={track} className="slides relative flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth motion-reduce:scroll-auto">
        {catches.map((c, i) => <li key={c.slug} className={ITEM}><CatchCard item={c} onOpen={() => setOpen(i)} /></li>)}
        {!full && <li className={ITEM}>
          <Link href="/formular" className="flex h-full min-h-64 flex-col justify-between gap-8 rounded-br-[44px] border-2 border-dashed border-deep/50 p-6 transition-colors hover:border-deep hover:bg-white">
            <Camera aria-hidden size={40} strokeWidth={1.5} className="text-deep" />
            <span>
              <span className="wide block text-xl">{invite}</span>
              <span className="link mt-3 inline-flex items-center gap-2">Pošlete nám ho <ArrowRight size={18} aria-hidden /></span>
            </span>
          </Link>
        </li>}
      </ul>
      {full && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
          <CatchInvite text={invite} />
          {catches.length > 3 && <div className="flex gap-3">
          <button type="button" className={arrow} aria-label="Předchozí úlovky" onClick={() => move(-1)}><ArrowLeft size={20} /></button>
          <button type="button" className={arrow} aria-label="Další úlovky" onClick={() => move(1)}><ArrowRight size={20} /></button>
          </div>}
        </div>
      )}
      {open !== null && <CatchDialog items={catches} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
