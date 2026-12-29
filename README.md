# Klub sportovních rybářů Kněžice

Web klubu. Next.js 16, TypeScript, Tailwind CSS 4, administrace Keystatic.

## Spuštění na počítači

```bash
npm install
npm run dev        # http://localhost:3000
```

Administrace je na <http://localhost:3000/keystatic>. Na počítači ukládá rovnou do souborů, na živém webu přes GitHub.

## Kde co je

| Cesta | Obsah |
|---|---|
| `content/aktuality/` | aktuality |
| `content/akce/` | akce; proběhlé se samy přesunou do archivu |
| `content/ulovky/` | úlovky |
| `content/pro-cleny/` | sekce Pro členy (**není chráněná heslem**) |
| `content/stranky/` | hlavní stránka, O klubu, obsazenost chalupy, řád, doba lovu, dotazy, kontakt, menu a texty |
| `content/pravni/` | zásady ochrany údajů, podmínky používání |
| `public/images/` | obrázky |
| `keystatic.config.ts` | pole v administraci |
| `src/` | kód webu |

## Nastavení

Proměnné prostředí jsou popsané v `.env.example`.

Zmenšování fotek při commitu zapneš jednou příkazem `git config core.hooksPath .githooks`.

## Nasazení

Každý push do `main` nasadí Vercel. Proměnné se nastavují v *Settings → Environment Variables* a platí až po novém nasazení.

Na adrese `*.vercel.app` web posílá `X-Robots-Tag: noindex`. Po připojení vlastní domény a novém nasazení hlavička sama zmizí.

Administrace na živém webu ukládá přes GitHub App. Aplikace musí být nainstalovaná na tento repozitář a mezi *Callback URL* mít `https://<doména>/api/keystatic/github/oauth/callback`.

## Zabezpečení

- Administrace: heslo, podepsaná cookie na 7 dní, 5 pokusů za 15 minut. Ukládání na živém webu navíc vyžaduje přihlášení na GitHub.
- Formulář: přijímá jen požadavky z vlastního webu, omezuje počet pokusů, ověří obrázek a odstraní z něj polohu GPS.
- Bezpečnostní hlavičky včetně Content-Security-Policy jsou v `next.config.ts`. Nová vložená služba (mapa, video) se tam musí povolit.

## Kontrola před nasazením

```bash
npm run lint
npm run build
```
