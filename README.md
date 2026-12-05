# Winter Hijinks (`WH`)

**Winter Hijinks** is an interactive southbound winter road-trip operating manual, live financial calculator suite, corridor map, 35mm Photo Relic field journal, and plain-English family brief for leaving **Bucks County, PA** winter weather with two pups (**Rigatoni & Penne**).

- **Live Site:** [https://life.ettilapse.com](https://life.ettilapse.com)
- **Shareable Family Brief:** [https://life.ettilapse.com/family](https://life.ettilapse.com/family)
- **Repository:** [https://github.com/selfdestructer/winter-hijinks](https://github.com/selfdestructer/winter-hijinks)

---

## Highlights

- **Snow-to-Sun Atmosphere (`SnowAtmosphere.tsx`):** HTML5 `<canvas>` snow simulation tied to the active corridor stop's `snowIntensity` (`1.0` in Bucks County, PA → `0.0` in Texas & the Southwest), with `prefers-reduced-motion` support and a header pause toggle.
- **7 Synced Interactive Calculators (`/calculators` & `/admin` Bridge):**
  - Core Survival + Two Pups vs. Pump Impulse Firewall (direct `$/gal` self-input, real 12-week cash trajectory, normalized dollar allocation, Recharts donut & 4-scenario comparison)
  - Editable Daily Stacked Workday Builder (Dawn, Anchor, Return Leg, Zero-Mile Dusk)
  - 2026 Split-Year IRS Mileage (`72.5¢` H1 / `76¢` H2), SE + QBI Tax Set-Aside & Multi-State Nonresident Filing Checker (with Trip Ledger & Tank Mileage sync)
  - Lodging Arbitrage & TrustedHousesitters Breakeven (`$12/sit` fee math + dynamic N-day comparator with Apply-to-Budget)
  - Corridor Route Fuel, Backhaul & Cash Runway Calculator
  - Monthly Non-Courier Platform Mix & Hourly Yield Optimizer
  - Fuel Purchase, Tank Range (`1/2`, `1/4` to Empty) & Work/Personal Mileage Logger
- **Admin Studio ↔ Visitor ↔ Google Sheets Bridge (`/admin`):** Embeds all 7 calculators directly inside Hijinks Studio (`AdminStudioPage.tsx`), tracks the most recently saved & exported calculator (`publishedBridge`), spotlights it on `/`, `/family`, `/journal`, and `/calculators`, and exports structured bridge/snapshot/ledger/mileage rows to Google Sheets (TSV, CSV, and Apps Script webhook) and `public/content/site-content.json`.
- **Interactive Corridor Map (`/winter-hubs`):** Leaflet map spanning 9 waypoints from Bucks County, PA → NC → GA → TX → Tucson → Phoenix/Scottsdale → Quartzsite/Yuma (plus Florida and NV/CA spurs), featuring **Drive South** auto-playback, **Full US** zoom, and a live weather/pup comfort HUD.
- **35mm Photo Relic Contact Sheet (`PhotoRelicCard.tsx`):** Editorial road-journal frames alongside browser-persisted compressed device photo uploads (`imageCompressor.ts`) and pup/rig customization (`CrewPersonalizerModal.tsx`).
- **Non-Courier Work Arsenal (`/work`) & 14-Day Launch Plan (`/playbook`):** Filterable 15-platform directory, 2026 pay bands, Four-Horizon advance planning cadence, and a persistent 12-item 14-day pre-departure checklist.
- **Taxes, State Lines & Sources (`/taxes-compliance`, `/sources`):** IRS Pub. 463 itinerant-worker rules, multi-state tax tiers, personal auto insurance guidance, PA MVR/Clean Slate/Checkr reference, and 178 clickable research citations (`Cite.tsx`).

---

## Routes (`src/App.tsx`)

| Route | Page Component | Purpose |
| :--- | :--- | :--- |
| `/` | [`HomePage`](src/pages/HomePage.tsx) | Snow-to-sun hero, latest Admin-saved calculator spotlight, 2×2 KPI grid, 4-tier stack, 35mm roll |
| `/calculators` | [`CalculatorsPage`](src/pages/CalculatorsPage.tsx) | 7 synced calculators opening on the most recently saved Admin calculator |
| `/winter-hubs` | [`WinterHubsPage`](src/pages/WinterHubsPage.tsx) | Interactive Leaflet corridor map, waypoint dossier, hub comparator, Jan–Feb 2027 events, AAA gas chart |
| `/work` | [`WorkPage`](src/pages/WorkPage.tsx) | Filterable 15-platform non-courier directory, 2026 pay-band chart, and late-2026 skip list |
| `/playbook` | [`PlaybookPage`](src/pages/PlaybookPage.tsx) | Four-Horizon advance cadence, Anchor-First Corridor-Stack OS, Two-Pups kit, persistent 14-day checklist |
| `/taxes-compliance` | [`TaxesCompliancePage`](src/pages/TaxesCompliancePage.tsx) | IRS Pub. 463 itinerant rule, 2026 mileage & 1099 thresholds, multi-state map, auto insurance & MVR |
| `/journal` | [`JournalPage`](src/pages/JournalPage.tsx) | Published dispatches with `[calc:*]` embeds, latest calculator spotlight, pinned snapshot, 35mm gallery |
| `/family` | [`FamilyPage`](src/pages/FamilyPage.tsx) | Plain-English peace-of-mind brief with live math proof, pup standards, checkpoints, and copy-to-text |
| `/sources` | [`SourcesPage`](src/pages/SourcesPage.tsx) | Categorized, searchable directory of all 178 verified research citations |
| `/admin` | [`AdminStudioPage`](src/pages/AdminStudioPage.tsx) | Hijinks Studio: Calculators Bridge (7 tools), Blog Composer, Media Manager, Sheets & GitHub CMS |

---

## Local Development & Build

`package.json` invokes Vite and TypeScript directly through `node ./node_modules/...` so scripts execute reliably on Android/Termux and shared storage (`noexec`) without relying on `.bin/` symlinks:

```bash
# Install dependencies
npm install

# Start local dev server (http://127.0.0.1:5173)
npm run dev

# Type-check and build production bundle (dist/)
npm run build

# Preview production build (http://127.0.0.1:4173)
npm run preview
```

---

## Documentation Suite

- **[`CHANGELOG.md`](CHANGELOG.md)** — Verified release history covering the initial 8-route Stitch build, Vercel SPA rewrites & clickable citations, Winter Hijinks rebrand, Rigatoni & Penne defaults, and documentation alignment.
- **[`docs/FEATURES.md`](docs/FEATURES.md)** — Detailed user & contributor guide to every route, calculator formula/slider, map control, Photo Relic upload, and Family Brief.
- **[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)** — Technical architecture covering `AppContext` (`localStorage` keys & 27 derived metrics), `src/data/` modules, Stitch design tokens in `tailwind.config.js`, Leaflet/Recharts/Framer Motion integration, and `vercel.json` SPA routing.

---

## Installed Agent Skills (`.agents/skills/`)

- [`winter-hijinks-docs`](.agents/skills/winter-hijinks-docs/SKILL.md) — Documentation & release-notes guidelines for Winter Hijinks.
- [`frontend-design`](.agents/skills/frontend-design/SKILL.md) — Distinctive editorial UI design guidance.
- [`animate`](.agents/skills/animate/SKILL.md) — Purposeful motion design and animation polish.
- [`photo-relic-editorial`](.agents/skills/photo-relic-editorial/SKILL.md) — Editorial pattern pairing truthful 35mm photography with warm paper Photo Relic plates.
- [`web-maps-leaflet`](.agents/skills/web-maps-leaflet/SKILL.md) — Best-practice Leaflet initialization, custom `L.divIcon` markers, and clean teardown patterns.
