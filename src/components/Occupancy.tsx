"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { formatRange } from "@/lib/format";

export type Period = { from: string; to: string; label: string };

const MONTHS = ["Leden", "Únor", "Březen", "Duben", "Květen", "Červen", "Červenec", "Srpen", "Září", "Říjen", "Listopad", "Prosinec"];
const DAYS = ["po", "út", "st", "čt", "pá", "so", "ne"];

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const find = (list: Period[], date: string) => list.filter((p) => p.from <= date && date <= p.to);

function Month({ year, month, booked, events, today }: { year: number; month: number; booked: Period[]; events: Period[]; today: string }) {
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7; // týden začíná pondělím
  return (
    <li className="w-[86%] shrink-0 snap-center rounded-br-[28px] border border-line p-4 sm:w-auto">
      <h3 className="mb-3 text-lg">{MONTHS[month]}</h3>
      <div className="grid grid-cols-7 gap-1 text-center text-[0.95rem]">
        {DAYS.map((d) => <span key={d} aria-hidden className="pb-1 text-sm text-muted">{d}</span>)}
        {Array.from({ length: count }, (_, i) => {
          const date = iso(year, month, i + 1);
          const b = find(booked, date);
          const e = find(events, date);
          const note = [b.length > 0 && ["Chalupa obsazena", ...b.map((x) => x.label).filter(Boolean)].join(": "), ...e.map((x) => x.label)].filter(Boolean).join(", ");
          const look = b.length ? "bg-deep font-semibold text-white" : e.length ? "bg-accent/35 font-semibold" : "";
          return (
            <span key={date} title={note || undefined} style={i ? undefined : { gridColumnStart: offset + 1 }} className={`grid aspect-square place-items-center rounded-[4px] ${look} ${date === today ? "ring-2 ring-ink" : ""}`}>
              <span>{i + 1}{note && <span className="sr-only"> – {note}</span>}</span>
            </span>
          );
        })}
      </div>
    </li>
  );
}

function PeriodList({ title, items, empty }: { title: string; items: Period[]; empty: string }) {
  return (
    <div>
      <h3 className="text-lg">{title}</h3>
      {items.length === 0 && <p className="mt-3 text-muted">{empty}</p>}
      <ul className="mt-3">
        {items.map((p, i) => (
          <li key={i} className="flex flex-wrap gap-x-4 border-b border-line py-2">
            <span className="font-semibold">{formatRange(p.from, p.to)}</span>{p.label && <span className="text-muted">{p.label}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Roční kalendář chalupy. Na mobilu se měsíce posouvají do strany. */
export default function Occupancy({ booked, events, today }: { booked: Period[]; events: Period[]; today: string }) {
  const thisYear = Number(today.slice(0, 4));
  const [year, setYear] = useState(thisYear);
  const months = useRef<HTMLUListElement>(null);

  // Mobil: začni u aktuálního měsíce
  useEffect(() => {
    const ul = months.current;
    const li = ul?.children[year === thisYear ? Number(today.slice(5, 7)) - 1 : 0] as HTMLElement | undefined;
    if (ul && li && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = li.offsetLeft - (ul.clientWidth - li.clientWidth) / 2;
  }, [year, thisYear, today]);

  const years = [...booked, ...events].flatMap((p) => [Number(p.from.slice(0, 4)), Number(p.to.slice(0, 4))]);
  const min = Math.min(thisYear, ...years);
  const max = Math.max(thisYear + 1, ...years);
  const inYear = (p: Period) => p.from <= `${year}-12-31` && p.to >= `${year}-01-01`;
  const arrow = "grid size-11 cursor-pointer place-items-center rounded-full bg-accent text-ink transition-colors hover:bg-[#2fd6c5] disabled:cursor-default disabled:bg-[#cbd8d9] disabled:text-[#5f7578]";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex items-center gap-4">
          <button type="button" className={arrow} aria-label="Předchozí rok" disabled={year <= min} onClick={() => setYear(year - 1)}><ArrowLeft size={20} /></button>
          <p aria-live="polite" className="wide text-2xl">{year}</p>
          <button type="button" className={arrow} aria-label="Další rok" disabled={year >= max} onClick={() => setYear(year + 1)}><ArrowRight size={20} /></button>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li className="flex items-center gap-2"><span aria-hidden className="size-5 rounded-[4px] bg-deep" />Chalupa obsazena</li>
          <li className="flex items-center gap-2"><span aria-hidden className="size-5 rounded-[4px] bg-accent/35" />Závody a jiné akce</li>
          <li className="flex items-center gap-2"><span aria-hidden className="size-5 rounded-[4px] ring-2 ring-ink ring-inset" />Dnes</li>
        </ul>
      </div>
      <ul ref={months} className="slides relative -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {MONTHS.map((_, m) => <Month key={m} year={year} month={m} booked={booked} events={events} today={today} />)}
      </ul>
      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <PeriodList title={`Chalupa obsazena ${year}`} items={booked.filter(inYear)} empty="Zatím žádná rezervace." />
        <PeriodList title={`Závody a jiné akce ${year}`} items={events.filter(inYear)} empty="Zatím žádná akce." />
      </div>
    </div>
  );
}
