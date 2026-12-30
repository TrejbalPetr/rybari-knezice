import { cache } from "react";
import { createReader } from "@keystatic/core/reader";
import config from "../../keystatic.config";

// Obsah čte přímo Keystatic, takže web i administrace používají stejná pole
const reader = createReader(process.cwd(), config);

function must<T>(value: T | null, name: string): T {
  if (value === null) throw new Error(`Chybí soubor s obsahem: ${name}`);
  return value;
}

const { singletons: s, collections: c } = reader;

export const getSettings = cache(async () => must(await s.nastaveni.read(), "nastaveni"));
export const getContact = cache(async () => must(await s.kontakt.read(), "kontakt"));
export const getHome = cache(async () => must(await s.domu.read(), "domu"));
export const getAbout = cache(async () => must(await s.oKlubu.read(), "o-klubu"));
export const getTexts = cache(async () => must(await s.texty.read(), "texty"));
export const getFaq = cache(async () => must(await s.dotazy.read(), "dotazy").dotazy);

async function readDocument(name: "zasady" | "podminky") {
  const doc = must(await s[name].read(), name);
  return { title: doc.title, subtitle: doc.platnost, body: await doc.body() };
}
export const getLegal = cache(readDocument);

export const getRules = cache(async () => {
  const doc = must(await s.rad.read(), "rad");
  return { title: doc.title, subtitle: doc.subtitle, body: await doc.body() };
});

const byDateDesc = (a: { date: string | null }, b: { date: string | null }) => (b.date ?? "").localeCompare(a.date ?? "");

export const getNews = cache(async () =>
  (await c.aktuality.all())
    .filter(({ entry }) => entry.status === "Online")
    .map(({ slug, entry }) => ({ slug, ...entry }))
    .sort(byDateDesc)
);
export type Article = Awaited<ReturnType<typeof getNews>>[number];

export const getMembersItems = cache(async () => {
  const items = (await c.proCleny.all()).filter(({ entry }) => entry.status === "Online");
  const full = await Promise.all(items.map(async ({ slug, entry }) => ({ ...entry, slug, body: await entry.body() })));
  return full.sort(byDateDesc);
});

/** Smazané číslo ukládá Keystatic jako NaN, na webu ho bereme jako nevyplněné. */
const measured = (n: number | null) => (n && n > 0 ? n : null);

export const getCatches = cache(async () =>
  (await c.ulovky.all())
    .map(({ slug, entry }) => ({ slug, ...entry, weightKg: measured(entry.weightKg), lengthCm: measured(entry.lengthCm) }))
    .sort(byDateDesc)
);
export type Catch = Awaited<ReturnType<typeof getCatches>>[number];

export const pragueToday = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Prague" });

/** Akce rozdělené na budoucí (od nejbližší) a proběhlé (od poslední). */
export const getEvents = cache(async () => {
  const today = pragueToday();
  const all = (await c.akce.all()).map(({ slug, entry }) => ({ slug, ...entry })).sort(byDateDesc);
  const isOver = (e: (typeof all)[number]) => (e.dateEnd ?? e.date) < today;
  return { upcoming: all.filter((e) => !isOver(e)).reverse(), past: all.filter(isOver) };
});
export type ClubEvent = Awaited<ReturnType<typeof getEvents>>["past"][number];

/** Kalendář chalupy. Jen termíny bez jmen, stránka i repozitář jsou veřejné. */
export const getOccupancy = cache(async () => {
  const cottage = must(await s.chalupa.read(), "chalupa");
  const byFrom = (a: { from: string }, b: { from: string }) => a.from.localeCompare(b.from);
  const booked = cottage.obsazenost
    .flatMap(({ od, do: to }) => (od ? [{ from: od, to: to && to > od ? to : od, label: "" }] : []))
    .sort(byFrom);
  const { upcoming, past } = await getEvents();
  const events = [...past, ...upcoming].map((e) => ({ from: e.date, to: e.dateEnd ?? e.date, label: e.title })).sort(byFrom);
  return { title: cottage.nadpis, intro: cottage.uvod, booked, events, today: pragueToday() };
});

/** Doba lovu pro aktuální měsíc. */
export const getFishingHours = cache(async () => {
  const { mesice } = must(await s.dobaLovu.read(), "doba-lovu");
  return Object.values(mesice)[Number(pragueToday().slice(5, 7)) - 1];
});
