import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Výzva pod úlovky, zůstává vidět i při velkém počtu karet. */
export default function CatchInvite({ text }: { text: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <p className="text-lg font-semibold">{text}</p>
      <Link href="/formular" className="btn">Pošlete nám ho <ArrowRight size={18} aria-hidden /></Link>
    </div>
  );
}
