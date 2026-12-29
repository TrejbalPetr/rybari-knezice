"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";
import SmartLink from "./SmartLink";

type Props = { menu: { text: string; odkaz: string }[]; name: string };

export default function Header({ menu, name }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-accent bg-white">
      <div className="wrap flex h-[76px] items-center justify-between gap-6">
        <Link href="/" onClick={close} aria-label={`${name}, hlavní stránka`} className="flex items-center gap-3">
          <Logo className="h-12 w-auto" />
          <span className="wide max-w-[11.5rem] text-[0.95rem] leading-tight">{name}</span>
        </Link>
        <nav aria-label="Hlavní menu" className="-mr-3.5 hidden self-stretch lg:flex">
          {menu.map((n) => (
            <SmartLink
              key={n.odkaz}
              href={n.odkaz}
              aria-current={isActive(n.odkaz) ? "page" : undefined}
              className="relative flex items-center px-3.5 font-semibold after:absolute after:inset-x-3.5 after:bottom-0 after:h-1.5 after:origin-left after:scale-x-0 after:bg-accent after:transition-transform hover:after:scale-x-100 aria-[current]:after:scale-x-100"
            >
              {n.text}
            </SmartLink>
          ))}
        </nav>
        <button type="button" className="-mr-2 cursor-pointer p-2 lg:hidden" aria-label={open ? "Zavřít menu" : "Otevřít menu"} aria-expanded={open} aria-controls="mobilni-menu" onClick={() => setOpen(!open)}>
          {open ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>
      {open && (
        <nav id="mobilni-menu" aria-label="Hlavní menu" className="absolute inset-x-0 top-full h-[calc(100dvh-79px)] overflow-y-auto bg-white px-5 py-3 lg:hidden">
          {menu.map((n) => (
            <SmartLink key={n.odkaz} href={n.odkaz} onClick={close} aria-current={isActive(n.odkaz) ? "page" : undefined} className="wide block border-b border-line py-4 text-xl aria-[current]:text-deep">
              {n.text}
            </SmartLink>
          ))}
        </nav>
      )}
    </header>
  );
}
