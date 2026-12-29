import { Download } from "lucide-react";

export default function Downloads({ files }: { files: readonly { nazev: string; soubor: string | null }[] }) {
  const ready = files.filter((f) => f.soubor);
  if (!ready.length) return null;
  return (
    <ul className="mt-6 grid max-w-[46rem] gap-2">
      {ready.map((f) => (
        <li key={f.soubor}>
          <a href={f.soubor!} download className="flex items-center gap-3 rounded-[4px] bg-band px-4 py-3 font-semibold hover:bg-[#e0ebeb]">
            <Download size={20} aria-hidden className="text-deep" /> {f.nazev || "Stáhnout soubor"}
          </a>
        </li>
      ))}
    </ul>
  );
}
