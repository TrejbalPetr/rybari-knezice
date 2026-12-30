import type { ReactNode } from "react";

const MONTHS = ["leden", "únor", "březen", "duben", "květen", "červen", "červenec", "srpen", "září", "říjen", "listopad", "prosinec"];

const parts = (date: string) => date.split("-").map(Number);

/** 2026-01-31 → 31. 1. 2026 (bez Date, aby nehrozil posun časového pásma) */
export function formatDate(date: string): string {
  const [y, m, d] = parts(date);
  return `${d}.\u00a0${m}.\u00a0${y}`;
}

export function formatRange(from: string, to?: string | null): string {
  if (!to || to === from) return formatDate(from);
  const [y1, m1, d1] = parts(from);
  const [y2] = parts(to);
  return `${d1}.\u00a0${m1}.${y1 === y2 ? "" : `\u00a0${y1}`} – ${formatDate(to)}`;
}

export function dayAndMonth(date: string) {
  const [, m, d] = parts(date);
  return { day: d, month: MONTHS[m - 1] };
}

export const formatNumber = (n: number) => n.toLocaleString("cs-CZ");

export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;

export const isExternal = (href: string) => /^https?:\/\//i.test(href);

export function toText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(toText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return toText((node as { props: { children?: ReactNode } }).props.children);
  }
  return "";
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
