import { collection, config, fields, singleton } from "@keystatic/core";

const line = (label: string, description?: string) => fields.text({ label, description });
const area = (label: string, description?: string) => fields.text({ label, description, multiline: true });
const required = { validation: { isRequired: true } } as const;

const image = (label: string, directory: string, description?: string) =>
  fields.image({ label, description, directory: `public/images/${directory}`, publicPath: `/images/${directory}/` });

const status = fields.select({
  label: "Stav",
  description: "Koncept je na webu skrytý. Soubor s textem je ale dohledatelný ve veřejném repozitáři na GitHubu.",
  options: [
    { label: "Online", value: "Online" },
    { label: "Koncept (skrytý)", value: "Koncept" },
  ],
  defaultValue: "Online",
});

const pageText = (label: string, extra = {}) =>
  fields.object({ nadpis: line("Nadpis"), uvod: area("Úvodní text"), ...extra }, { label });

const link = (label: string) =>
  line(label, "Stránka na webu začíná lomítkem (/rad), cizí web celou adresou (https://…).");

const richText = (label: string, directory?: string) =>
  fields.mdx({
    label,
    extension: "md",
    options: directory
      ? { image: { directory: `public/images/${directory}`, publicPath: `/images/${directory}/` } }
      : { image: false },
  });

const attachments = (directory: string) =>
  fields.array(
    fields.object({
      nazev: line("Název"),
      soubor: fields.file({ label: "Soubor", directory: `public/${directory}`, publicPath: `/${directory}/` }),
    }),
    { label: "Soubory ke stažení", description: "Např. přihláška v PDF.", itemLabel: (p) => p.fields.nazev.value || "Nový soubor" }
  );

const MONTHS = ["leden", "unor", "brezen", "duben", "kveten", "cerven", "cervenec", "srpen", "zari", "rijen", "listopad", "prosinec"] as const;
const MONTH_LABELS = ["Leden", "Únor", "Březen", "Duben", "Květen", "Červen", "Červenec", "Srpen", "Září", "Říjen", "Listopad", "Prosinec"];

export default config({
  // Na počítači se ukládá rovnou do souborů, na živém webu přes GitHub
  storage:
    process.env.NODE_ENV === "development"
      ? { kind: "local" }
      : { kind: "github", repo: "TrejbalPetr/rybari-knezice" },
  ui: {
    brand: { name: "KSR Kněžice" },
    navigation: {
      Obsah: ["aktuality", "akce", "ulovky", "proCleny", "chalupa"],
      Stránky: ["domu", "oKlubu", "rad", "dobaLovu", "dotazy", "texty"],
      "Klub a web": ["kontakt", "nastaveni", "zasady", "podminky"],
    },
  },
  collections: {
    aktuality: collection({
      label: "Aktuality",
      slugField: "title",
      path: "content/aktuality/*",
      previewUrl: "/aktuality/{slug}",
      format: { contentField: "body" },
      columns: ["status", "date"],
      schema: {
        title: fields.slug({ name: { label: "Nadpis", ...required } }),
        status,
        date: fields.date({ label: "Datum", ...required }),
        excerpt: area("Perex", "Jedna až dvě věty. Zobrazí se na kartě i nad článkem."),
        coverImage: image("Náhledový obrázek", "aktuality"),
        body: richText("Text", "aktuality"),
        galerie: fields.array(
          fields.object({ foto: image("Fotka", "aktuality"), popis: line("Popis fotky") }),
          { label: "Fotogalerie pod článkem", itemLabel: (p) => p.fields.popis.value || "Fotka" }
        ),
        soubory: attachments("soubory/aktuality"),
      },
    }),
    akce: collection({
      label: "Akce",
      slugField: "title",
      path: "content/akce/*",
      format: { data: "yaml" },
      columns: ["date"],
      schema: {
        title: fields.slug({ name: { label: "Název akce", ...required } }),
        date: fields.date({ label: "Od (datum)", ...required }),
        dateEnd: fields.date({ label: "Do (volitelné)", description: "Jen u vícedenních akcí. Po skončení se akce sama přesune mezi proběhlé." }),
        note: line("Poznámka", "Např. „Rybník uzavřen“."),
        popis: area("Podrobnosti (volitelné)"),
        odkaz: link("Odkaz (volitelný)"),
      },
    }),
    ulovky: collection({
      label: "Úlovky",
      slugField: "title",
      path: "content/ulovky/*",
      format: { data: "yaml" },
      columns: ["species", "angler", "date"],
      schema: {
        title: fields.slug({
          name: { label: "Úlovek", description: "Jediné povinné pole, např. „Kapr obecný 81 cm“. Co nevyplníš, se na webu nezobrazí.", ...required },
        }),
        species: line("Druh ryby", "Bez něj se jako nadpis ukáže název úlovku. Slouží i k filtrování."),
        angler: line("Rybář", "Zveřejňuj jen s jeho souhlasem."),
        date: fields.date({ label: "Datum" }),
        method: line("Způsob lovu"),
        bait: line("Nástraha"),
        lengthCm: fields.number({ label: "Délka (cm)", step: 0.1 }),
        weightKg: fields.number({ label: "Váha (kg)", step: 0.01 }),
        photo: image("Fotka", "ulovky", "Nejlépe na šířku, aspoň 1200 px."),
      },
    }),
    proCleny: collection({
      label: "Pro členy",
      slugField: "title",
      path: "content/pro-cleny/*",
      format: { contentField: "body" },
      columns: ["status", "date"],
      schema: {
        title: fields.slug({
          name: { label: "Nadpis", description: "Stránku vidí kdokoliv, není chráněná heslem.", ...required },
        }),
        status,
        date: fields.date({ label: "Datum", ...required }),
        body: richText("Text", "pro-cleny"),
        soubory: attachments("soubory/pro-cleny"),
      },
    }),
  },
  singletons: {
    domu: singleton({
      label: "Hlavní stránka",
      path: "content/stranky/domu",
      previewUrl: "/",
      format: { data: "yaml" },
      schema: {
        slidy: fields.array(
          fields.object({
            obrazek: image("Fotka", "stranky/domu", "Na šířku, aspoň 1600 px."),
            nadpis: line("Nadpis"),
            text: area("Text"),
            tlacitko: line("Text tlačítka"),
            odkaz: link("Kam tlačítko vede"),
          }),
          { label: "Velké fotky nahoře", itemLabel: (p) => p.fields.nadpis.value || "Nová fotka" }
        ),
        aktualityNadpis: line("Aktuality – nadpis"),
        dnesNadpis: line("Panel „Dnes u vody“ – nadpis"),
        akceNadpis: line("Akce – nadpis"),
        ulovkyNadpis: line("Úlovky – nadpis"),
        ulovkyVyzva: line("Úlovky – výzva k poslání fotky"),
        klubNadpis: line("O klubu – nadpis"),
        klubText: area("O klubu – text"),
        cisla: fields.array(fields.object({ hodnota: line("Číslo"), popis: line("Popis") }), {
          label: "Klub v číslech",
          itemLabel: (p) => `${p.fields.hodnota.value} ${p.fields.popis.value}`,
        }),
        dotazyNadpis: line("Časté dotazy – nadpis"),
        kontaktNadpis: line("Kontakt – nadpis"),
      },
    }),
    chalupa: singleton({
      label: "Obsazenost chalupy",
      path: "content/stranky/chalupa",
      previewUrl: "/procleny",
      format: { data: "yaml" },
      schema: {
        nadpis: line("Nadpis"),
        uvod: area("Úvodní text"),
        obsazenost: fields.array(
          fields.object({
            od: fields.date({ label: "Od", ...required }),
            do: fields.date({ label: "Do", description: "U jednoho dne nech prázdné." }),
          }),
          { label: "Rezervace", description: "Závody a jiné akce se do kalendáře doplní samy ze sekce Akce.", itemLabel: (p) => `${p.fields.od.value ?? "?"} – ${p.fields.do.value ?? p.fields.od.value ?? "?"}` }
        ),
      },
    }),
    oKlubu: singleton({
      label: "O klubu",
      path: "content/stranky/o-klubu",
      previewUrl: "/o-klubu",
      format: { data: "yaml" },
      schema: {
        nadpis: line("Nadpis stránky"),
        uvod: area("Úvodní text"),
        sekce: fields.array(
          fields.object({
            nadpis: line("Nadpis"),
            text: area("Text", "Prázdný řádek začne nový odstavec."),
            obrazek: image("Fotka", "stranky/o-klubu"),
            popisObrazku: line("Popis fotky", "Pro nevidomé a vyhledávače."),
            naHlavni: fields.checkbox({ label: "Zobrazit jako kartu na hlavní stránce", defaultValue: false }),
          }),
          { label: "Části stránky", itemLabel: (p) => p.fields.nadpis.value || "Nová část" }
        ),
        vyborNadpis: line("Výbor – nadpis"),
      },
    }),
    rad: singleton({
      label: "Rybářský řád",
      path: "content/stranky/rad",
      previewUrl: "/rad",
      format: { contentField: "body" },
      schema: {
        title: line("Nadpis"),
        subtitle: line("Podnadpis (platnost)"),
        body: richText("Text řádu"),
      },
    }),
    dobaLovu: singleton({
      label: "Doba lovu po měsících",
      path: "content/stranky/doba-lovu",
      format: { data: "yaml" },
      schema: {
        mesice: fields.object(
          Object.fromEntries(MONTHS.map((m, i) => [m, line(MONTH_LABELS[i])])) as Record<(typeof MONTHS)[number], ReturnType<typeof line>>,
          { label: "Měsíce", description: "Ukazuje se v panelu „Dnes u vody“. Musí odpovídat rybářskému řádu." }
        ),
      },
    }),
    dotazy: singleton({
      label: "Časté dotazy",
      path: "content/stranky/dotazy",
      format: { data: "yaml" },
      schema: {
        dotazy: fields.array(fields.object({ otazka: line("Otázka"), odpoved: area("Odpověď") }), {
          label: "Dotazy",
          itemLabel: (p) => p.fields.otazka.value || "Nová otázka",
        }),
      },
    }),
    texty: singleton({
      label: "Texty ostatních stránek",
      path: "content/stranky/texty",
      format: { data: "yaml" },
      schema: {
        aktuality: pageText("Aktuality"),
        akce: fields.object(
          { nadpis: line("Nadpis"), uvod: area("Úvodní text"), prazdno: area("Když není žádná plánovaná akce"), archiv: line("Nadpis proběhlých akcí") },
          { label: "Akce" }
        ),
        ulovky: pageText("Úlovky"),
        proCleny: fields.object(
          { nadpis: line("Nadpis"), uvod: area("Úvodní text"), prazdno: area("Když tu nic není") },
          { label: "Pro členy" }
        ),
        formular: fields.object(
          { nadpis: line("Nadpis"), uvod: area("Úvodní text"), souhlas: area("Text souhlasu"), dekujeme: area("Zpráva po odeslání") },
          { label: "Formulář na úlovky" }
        ),
        kontakt: pageText("Kontakt"),
      },
    }),
    kontakt: singleton({
      label: "Kontakt, výbor a údaje spolku",
      path: "content/stranky/kontakt",
      previewUrl: "/kontakt",
      format: { data: "yaml" },
      schema: {
        adresa: line("Adresa"),
        mesto: line("PSČ a obec"),
        telefon: line("Telefon"),
        email: line("E-mail"),
        mapa: fields.url({ label: "Odkaz na mapu" }),
        spolek: fields.object(
          {
            nazev: line("Úřední název"),
            forma: line("Právní forma"),
            ico: line("IČO"),
            zapis: line("Zápis v rejstříku"),
            vznik: line("Datum vzniku"),
            datovaSchranka: line("Datová schránka (volitelné)"),
            ucet: line("Číslo účtu (volitelné)"),
          },
          { label: "Údaje spolku", description: "Musí odpovídat spolkovému rejstříku." }
        ),
        vybor: fields.array(fields.object({ funkce: line("Funkce"), jmeno: line("Jméno") }), {
          label: "Výkonný výbor",
          itemLabel: (p) => `${p.fields.funkce.value}: ${p.fields.jmeno.value}`,
        }),
      },
    }),
    nastaveni: singleton({
      label: "Nastavení webu",
      path: "content/stranky/nastaveni",
      format: { data: "yaml" },
      schema: {
        nazev: line("Název webu"),
        popis: area("Popis pro vyhledávače"),
        ogObrazek: image("Obrázek při sdílení", "stranky/nastaveni", "Doporučeno 1200 × 630 px."),
        menu: fields.array(fields.object({ text: line("Text"), odkaz: link("Odkaz") }), {
          label: "Menu",
          itemLabel: (p) => p.fields.text.value || "Nová položka",
        }),
        paticka: area("Text v patičce"),
        socialniSite: fields.array(fields.object({ nazev: line("Název"), odkaz: fields.url({ label: "Adresa" }) }), {
          label: "Sociální sítě",
          itemLabel: (p) => p.fields.nazev.value || "Nová síť",
        }),
      },
    }),
    zasady: singleton({
      label: "Zásady ochrany údajů",
      path: "content/pravni/zasady",
      previewUrl: "/zasady",
      format: { contentField: "body" },
      schema: { title: line("Nadpis"), platnost: line("Platnost"), body: richText("Text") },
    }),
    podminky: singleton({
      label: "Podmínky používání",
      path: "content/pravni/podminky",
      previewUrl: "/podminky",
      format: { contentField: "body" },
      schema: { title: line("Nadpis"), platnost: line("Platnost"), body: richText("Text") },
    }),
  },
});
