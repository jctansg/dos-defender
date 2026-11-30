# DOS Defender

A retro network-security simulation: malicious requests flood your server and you must inspect, filter and block threats before the system collapses. Red attacker figures converge on the server at screen centre — tap them to filter; let the green legit users through, because blocking them costs you. Difficulty ramps automatically across ten levels.

**Live:** https://jctansg.github.io/dos-defender/

## Features
- Tap red attackers to filter them; let green users through — wrong calls spike server load and can end the run
- Ten escalating levels: spawn rate, attacker ratio and speed all scale up automatically
- XP and level-up banner; peak-load danger overlay when the server is critical
- Synthesised Web Audio sound effects — no audio files, no backend
- Mouse, touch and keyboard-free tap/click input
- Sound toggle, share button, and works as a PWA — installable and cached for offline play
- Twelve languages, picked from the language selector in the topbar

## Languages

English, 中文, हिन्दी, Español, Français, Bahasa Indonesia, Português, Русский, العربية, 日本語, 한국어, Tiếng Việt — pick a language in the topbar.

## Play

Open `index.html` in any browser — no build step, no signup, no storage. The game stores nothing; scores live only for the session.

## Run locally

Any static server from the repo root or this folder:

```bash
python3 -m http.server 8000
# → http://localhost:8000/dos-defender/index.html
```

## Structure

```
dos-defender/
├── index.html … vn.html   # one page per language
├── style.css              # all styles (DOS terminal theme + topbar)
├── app.js                 # game engine, audio, input (ES module)
├── i18n.js                # dictionaries + t()/applyStaticI18n()
├── sw.js                  # service worker (PWA offline cache)
├── manifest.webmanifest   # PWA manifest
└── icon.svg / og-image.png
```

Migrated from the single-file original at `cybergames/dos-defender.html`, which remains unchanged.

## License

MIT
