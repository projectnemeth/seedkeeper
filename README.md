# Seedkeeper

A top-down pixel-art learning adventure for 2nd–3rd graders, built to run on older iPads (iOS 10.3+) as an installable web app. Explore, step inside buildings, help villagers, and grow the Fruit of the Spirit (Galatians 5:22–23) across three chapters:

| Chapter | Place | Goal | Size |
|---|---|---|---|
| 1 | Hopewell Valley | Plant 9 seeds to bring the Great Tree back to life | 60×44 map, 8 interiors |
| 2 | Harbor Light | Light 9 Fruit Lanterns so the lighthouse shines again | 80×56 map, 11 interiors, Gull Island |
| 3 | Cedar Heights | Fill 9 Harvest Baskets for the festival feast | 96×68 map, snowy pass, crystal-cave maze, 8 interiors |

Chapter 2 unlocks after Chapter 1 (Abe's wagon at the east end of the valley road); Chapter 3 unlocks after Chapter 2.

**Learning:** skip counting, place value, add/subtract, multiply/divide, fair sharing, time & elapsed time, money & making change, fractions & comparing fractions, measuring with a ruler, bar graphs, arrays/area/perimeter, rounding, units & calendar, two-step word problems, patterns, rhyming, syllables, spelling, contractions/compound words/verbs, opposites/synonyms, and reading comprehension. Every line can be read aloud. Minigames: Firefly Catch, Bubble Pop, Snowflake Catch, Patient Bees.

## Deploy
Cloudflare Pages straight from this repo (no build command, output = repo root). On the iPad: open the URL in Safari → Share → **Add to Home Screen**.

## Layout
- `index.html` — the whole game (built, Safari-10-safe)
- `sw.js`, `manifest.json`, `icon-*.png` — PWA bits
- `src/` — source: engine (`core`, `art`, `art2`, `world`, `main`, `ui`), learning (`learn`, `learn2`), chapters (`valley`+`story`, `chapter2`, `chapter3`)
- `python3 build.py` concatenates, transpiles with esbuild (`--target=safari10`) and writes `dist/`; copy `dist/*` to the repo root to deploy

Grown-ups: gear icon (top right), hold 3 seconds — grade level, read-aloud test, sound, per-skill progress.

Scripture quotations: World English Bible (public domain), with "the LORD" for the divine name.
