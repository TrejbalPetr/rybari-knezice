"use client";

import { useState } from "react";
import type { Catch } from "@/lib/content";
import CatchCard from "./CatchCard";
import CatchDialog from "./CatchDialog";

const PAGE = 12;

const SORTS = {
  date: { label: "Nejnovější", compare: (a: Catch, b: Catch) => (b.date ?? "").localeCompare(a.date ?? "") },
  weight: { label: "Nejtěžší", compare: (a: Catch, b: Catch) => (b.weightKg ?? 0) - (a.weightKg ?? 0) },
  length: { label: "Nejdelší", compare: (a: Catch, b: Catch) => (b.lengthCm ?? 0) - (a.lengthCm ?? 0) },
};

export default function CatchGallery({ catches }: { catches: Catch[] }) {
  const [species, setSpecies] = useState("");
  const [sort, setSort] = useState<keyof typeof SORTS>("date");
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);
  const all = [...new Set(catches.map((c) => c.species).filter(Boolean))].sort((a, b) => a.localeCompare(b, "cs"));
  const shown = catches.filter((c) => !species || c.species === species).sort(SORTS[sort].compare);

  return (
    <>
      {catches.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-5">
          <label className="grid gap-1.5 font-semibold">Druh ryby
            <select className="field min-w-52 font-normal" value={species} onChange={(e) => { setSpecies(e.target.value); setLimit(PAGE); }}>
              <option value="">Všechny druhy</option>
              {all.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 font-semibold">Seřadit
            <select className="field min-w-52 font-normal" value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </label>
        </div>
      )}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.slice(0, limit).map((c, i) => <li key={c.slug}><CatchCard item={c} onOpen={() => setOpen(i)} /></li>)}
      </ul>
      {shown.length > limit && (
        <div className="mt-10 text-center">
          <p className="mb-4 text-muted">Zobrazeno {limit} z {shown.length}</p>
          <button type="button" className="btn" onClick={() => setLimit(limit + PAGE)}>Zobrazit další</button>
        </div>
      )}
      {open !== null && <CatchDialog items={shown} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
