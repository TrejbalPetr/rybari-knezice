import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Article } from "@/lib/content";
import { formatDate } from "@/lib/format";

type Props = { href: string; image: string | null; title: string; meta?: string };

const zoom = "object-cover transition-transform duration-500 group-hover:scale-[1.04]";

/** Fotka se štítkem v rohu: aktuality i karty o klubu. */
export default function PhotoCard({ href, image, title, meta }: Props) {
  return (
    <Link href={href} className="group relative isolate flex min-h-[340px] items-end overflow-hidden rounded-br-[44px] bg-night">
      {image && <Image src={image} alt="" fill sizes="(min-width: 768px) 400px, 100vw" className={`-z-10 ${zoom}`} />}
      <div className="tag mr-6 mb-6 group-hover:bg-[#2fd6c5]">
        {meta && <p className="text-[0.95rem]">{meta}</p>}
        <h3 className="text-xl">{title}</h3>
      </div>
    </Link>
  );
}

export function NewsCard({ article: a }: { article: Article }) {
  return <PhotoCard href={`/aktuality/${a.slug}`} image={a.coverImage} title={a.title} meta={formatDate(a.date)} />;
}

/** Nejnovější aktualita: celá fotka a vedle ní text. */
export function LeadNewsCard({ article: a }: { article: Article }) {
  return (
    <Link href={`/aktuality/${a.slug}`} className="group grid overflow-hidden rounded-br-[44px] bg-accent text-ink md:min-h-[430px] md:grid-cols-2">
      <div className="relative min-h-[270px] overflow-hidden bg-night">
        {a.coverImage && <Image src={a.coverImage} alt="" fill sizes="(min-width: 768px) 620px, 100vw" className={zoom} />}
      </div>
      <div className="flex flex-col justify-end p-6 pb-9 md:p-9">
        <p>{formatDate(a.date)}</p>
        <h3 className="mt-2 text-[1.75rem] md:text-3xl">{a.title}</h3>
        <p className="mt-3 text-lg">{a.excerpt}</p>
        <p className="mt-6 flex items-center gap-3 font-semibold">Číst dál <ArrowRight size={20} aria-hidden className="transition-transform group-hover:translate-x-1.5" /></p>
      </div>
    </Link>
  );
}
