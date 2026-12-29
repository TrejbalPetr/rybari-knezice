"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Fish, X } from "lucide-react";
import type { Catch } from "@/lib/content";
import { CatchSize, catchDetails, catchName } from "./CatchCard";

type Props = { items: Catch[]; index: number; onChange: (index: number) => void; onClose: () => void };

/** Detail úlovku přes celou obrazovku, listuje se tlačítky, šipkami nebo tahem prstu. */
export default function CatchDialog({ items, index, onChange, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  const c = items[index];
  const details = catchDetails(c);
  const go = (step: number) => {
    const next = index + step;
    if (next >= 0 && next < items.length) onChange(next);
  };
  const button = "grid size-11 cursor-pointer place-items-center rounded-full bg-accent text-ink transition-colors hover:bg-[#2fd6c5] disabled:cursor-default disabled:bg-white/20 disabled:text-white/60";

  return (
    <dialog
      ref={dialog}
      aria-label="Detail úlovku"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
      onTouchStart={(e) => { touchX.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const moved = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(moved) > 60) go(moved > 0 ? -1 : 1);
      }}
      className="m-auto max-h-[94svh] w-[min(1200px,94vw)] max-w-none overflow-y-auto rounded-br-[56px] bg-night text-white backdrop:bg-[#001414]/85"
    >
      <div className="grid lg:grid-cols-[1.7fr_1fr]">
        <div className="relative h-[48svh] bg-[#001f1f] lg:h-[76svh]">
          {c.photo ? (
            <Image key={c.slug} src={c.photo} alt={`Úlovek: ${catchName(c)}`} fill sizes="(min-width: 1024px) 760px, 94vw" className="object-contain" />
          ) : (
            <Fish aria-hidden strokeWidth={1} className="absolute inset-0 m-auto size-32 text-white/35" />
          )}
        </div>
        <div className="flex flex-col p-6 md:p-8">
          <div aria-live="polite">
            <h2 className="pr-12 text-2xl md:text-3xl">{catchName(c)}</h2>
            <CatchSize item={c} className="mt-4 text-4xl md:text-5xl" />
            {details.length > 0 && (
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/25 pt-5 lg:grid-cols-1">
                {details.map(([k, v]) => <div key={k}><dt className="text-[#b5dcd9]">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
              </dl>
            )}
          </div>
          {items.length > 1 && (
            <div className="mt-auto flex items-center gap-4 pt-8">
              <button type="button" className={button} aria-label="Předchozí úlovek" disabled={index === 0} onClick={() => go(-1)}><ArrowLeft size={20} /></button>
              <span>{index + 1} z {items.length}</span>
              <button type="button" className={button} aria-label="Další úlovek" disabled={index === items.length - 1} onClick={() => go(1)}><ArrowRight size={20} /></button>
            </div>
          )}
        </div>
      </div>
      <button type="button" aria-label="Zavřít" onClick={() => dialog.current?.close()} className={`${button} absolute top-4 right-4`}><X size={20} /></button>
    </dialog>
  );
}
