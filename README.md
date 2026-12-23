# DOS Defender

A retro network-security simulation: malicious requests flood your server and you must inspect, filter and block threats before the system collapses. Red attacker figures converge on the server at screen centre — tap them to filter; let the green legit users through, because blocking them costs you. Difficulty ramps automatically across ten levels.

**Live:** https://jctansg.github.io/dos-defender/

## Requirements
- Node.js `>=22.23.4`
- npm

## Commands
Run these from the project root:

```sh
npm install
npm run dev       # local dev server at localhost:4321/dos-defender/
npm run build     # production build into dist/
npm run preview   # preview dist/ locally
npm run astro ... # run Astro CLI commands
```

The deployable site is the `dist/` directory. It is deployed at `https://jctansg.github.io/dos-defender/`, so `astro.config.mjs` sets `site` and `base`.

## Features
- Tap red attackers to filter them; let green users through — wrong calls spike server load and can end the run
- Ten escalating levels: spawn rate, attacker ratio and speed all scale up automatically
- XP and level-up banner; peak-load danger overlay when the server is critical
- Synthesised Web Audio sound effects — no audio files, no backend
- Mouse, touch and keyboard-free tap/click input
- Sound toggle, share button, and works as a PWA — installable and cached for offline play
- Twelve languages, picked from the language selector in the topbar

## Languages
English lives at `/`; the other eleven languages get their own routes (`/zh/`, `/hi/`, `/es/`, `/fr/`, `/id/`, `/pt/`, `/ru/`, `/ar/`, `/ja/`, `/ko/`, `/vi/`). `vn` is the internal code; it maps to the ISO `vi` prefix. Pick a language from the language menu to switch. Arabic renders right-to-left. The list of languages is English, 中文, हिन्दी, Español, Français, Bahasa Indonesia, Português, Русский, العربية, 日本語, 한국어, Tiếng Việt.

Open the site in any browser after `npm run dev` (or `npm run build` and serve `dist/`). No signup, no storage. The game stores nothing; scores live only for the session.

## Project structure
```text
src/
├── pageComponents/   Page body (DosDefender.astro)
├── layouts/          Base HTML document and head metadata
├── lib/              i18n dictionaries, locale helpers, SEO, sitemap
├── pages/            Routes (/, /[locale]/), 404 and sitemap.xml endpoint
├── scripts/          Application logic (app.js)
├── styles/           Global CSS
├── data/             Per-language head copy and metadata (seo.js)
└── content.js        Site identity and canonical URL
public/
├── icon.svg
├── og-image.png
├── manifest.webmanifest
└── sw.js             Service worker (PWA offline cache)
```

All twelve routes share one page component, one stylesheet and the same application code; changing tool logic or a translation is a single-file edit that takes effect on every language.

## Updating content
- Site identity and canonical URL: `SITE` in `src/content.js`
- Languages and URL prefixes: `src/lib/locales.js`
- Translations: dictionaries in `src/lib/i18n.js`
- Per-language head copy and JSON-LD metadata: `SEO` and `JSONLD` in `src/data/seo.js`
- Page copy and markup: `src/pageComponents/DosDefender.astro`
- Application logic: `src/scripts/app.js`
- Styles: `src/styles/global.css`
- Static files (icons, manifest, service worker, download payloads): `public/`

## Deployment
1. Run `npm run build`.
2. Upload the contents of `dist/` to the static host.
3. Confirm `SITE.url` in `src/content.js` and `base` in `astro.config.mjs` match the final public URL.

## License
MIT
