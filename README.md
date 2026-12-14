# Seedkeeper

A top-down pixel-art learning adventure for 2nd–3rd graders. Explore the Valley of Hopewell, help nine villagers, and earn the nine seeds of the Fruit of the Spirit (Galatians 5:22–23) to bring the Great Tree back to life. Built to run on older iPads (iOS 12/13+) as an installable, offline-capable web app.

**Learning:** skip counting, place value, adding/subtracting, multiplying/dividing, fair sharing, telling time, counting money, fractions, rhyming, spelling, word meanings, and reading comprehension. Every line can be read aloud.

## Play / install
Deployed on Cloudflare Pages straight from this repo (no build step, output = repo root). On the iPad: open the URL in Safari → Share → **Add to Home Screen**.

## Layout
- `index.html` — the whole game (built, Safari-12-safe)
- `sw.js`, `manifest.json`, `icon-*.png` — PWA bits
- `src/` — source; `python3 build.py` concatenates, transpiles with esbuild (`--target=safari12`) and writes `dist/`

Grown-ups: gear icon (top right), hold 3 seconds — grade level, read-aloud, sound, per-skill progress.

Scripture quotations: World English Bible (public domain), with "the LORD" for the divine name.
