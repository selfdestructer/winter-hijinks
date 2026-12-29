# Winter Hijinks (`WH`)

**Winter Hijinks** is an interactive southbound winter road-trip operating manual, 7-tool financial calculator suite, corridor & OSRM route planner, 35mm Photo Relic field journal, Clerk-protected Studio CMS, and plain-English family brief for leaving **Bucks County, PA** winter weather with two pups (**Rigatoni & Penne**).

- **Live Site:** [https://life.ettilapse.com](https://life.ettilapse.com)
- **Vercel Deployment:** [https://tumbling-rock-winter-playbook.vercel.app](https://tumbling-rock-winter-playbook.vercel.app)
- **Admin Studio:** [https://life.ettilapse.com/admin](https://life.ettilapse.com/admin)
- **Shareable Family Brief:** [https://life.ettilapse.com/family](https://life.ettilapse.com/family)
- **Road Journal & 35mm Roll:** [https://life.ettilapse.com/journal](https://life.ettilapse.com/journal)
- **Repository:** [https://github.com/selfdestructer/winter-hijinks](https://github.com/selfdestructer/winter-hijinks)

---

## Highlights

- **Snow-to-Sun Atmosphere (`SnowAtmosphere.tsx`):** HTML5 `<canvas>` snowfall simulation tied to the active corridor stop's `snowIntensity` (`1.0` in Bucks County, PA → `0.0` in Texas & the Southwest), with `prefers-reduced-motion` support and a header pause toggle.
- **7 Synced Interactive Calculators (`/calculators` & `/admin` Bridge):**
  1. **Core Survival + Two Pups vs. Pump Impulse Firewall** (`SurvivalFirewallCalc.tsx`) — direct `$/gal` self-input, real 12-week cash trajectory, normalized 5-segment dollar allocation, Recharts donut & 4-scenario lodging comparison.
  2. **Editable Daily Stacked Workday Builder** (`DailyStackCalc.tsx`) — Dawn, Anchor, Return Leg, and Zero-Mile Dusk blocks with direct fuel vs. `$0.38/mi` full benchmark toggle.
  3. **2026 Split-Year IRS Mileage (`72.5¢` H1 / `76¢` H2), SE + QBI Tax Set-Aside & Multi-State Nonresident Filing Checker** (`TaxStatesCalc.tsx`) — with 1-click Trip Ledger & Tank Work Mileage sync.
  4. **Lodging Arbitrage & TrustedHousesitters Breakeven** (`LodgingCalc.tsx`) — `$12/sit` booking-fee math + dynamic N-day comparator with 1-click Apply-to-Budget.
  5. **Corridor Route Fuel, Backhaul & Cash Runway Calculator** (`CorridorRunwayCalc.tsx`) — segment-weighted AAA gas cost, backhaul offset, and zero-income savings runway.
  6. **Monthly Non-Courier Platform Mix & Hourly Yield Optimizer** (`GigMixCalc.tsx`) — 4-tier monthly mix outputting true net `$/hr` and survival floor coverage.
  7. **Fuel Purchase, Tank Range (`1/2`, `1/4` to Empty) & Work/Personal Mileage Logger** (`MileageTankCalc.tsx`) — fill-up logger with measured MPG, remaining tank range, and budget/tax sync.
- **Clerk-Protected Hijinks Studio CMS (`/admin/*`):**
  - **Clerk Admin Gate (`AdminClerkGate.tsx`, `clerkConfig.ts`):** Header `Login` / `Admin` + `UserButton` controls and role/email-gated `/admin/*` workspace via `@clerk/react` (gracefully open in local dev when `VITE_CLERK_PUBLISHABLE_KEY` is unset).
  - **Admin ↔ Visitor ↔ Google Sheets Bridge:** Saving or exporting any calculator auto-publishes `publishedBridge` to front-facing spotlights (`/`, `/family`, `/journal`, `/calculators`), pins a public snapshot, and exports `CalculatorBridge`, `Snapshots`, `TripLedger`, and `MileageLog` rows via TSV, CSV, Google Apps Script webhook, or GitHub Contents API (`public/content/site-content.json`).
  - **OSRM Route, Street View & POI Map Planner (`AdminRoutePlanner.tsx`):** Live OSRM driving geometry & leg fuel costs, Nominatim place search, 1-click Overpass scouting for nearby dog parks, 24h vets, and campsites, 360° Google Street View links, and route CSV export.
  - **1-Click Site Page Images Manager (`PageImagesManager.tsx`) & 35mm Media Studio:** Instant hero/banner replacement for `/`, `/family`, and `/winter-hubs` (device upload with `<canvas>` compression, gallery picker, or URL) alongside a 5-frame default 35mm Photo Relic roll (`EXP 00 / 36` Asbury Park jetty → `EXP 31 / 36` Sonoran dusk) and Markdown + `[calc:*]` / `[gallery:*]` blog composer.
- **Interactive Corridor Map (`/winter-hubs`), Work Arsenal (`/work`), 14-Day Plan (`/playbook`) & Compliance (`/taxes-compliance`, `/sources`):** 9-waypoint Leaflet map with **Drive South** playback, filterable 15-platform non-courier directory, persistent 12-item launch checklist, IRS Pub. 463 / multi-state tax guide, and 178 clickable research citations (`Cite.tsx`).

---

## Routes (`src/App.tsx`)

| Route | Page Component | Purpose |
| :--- | :--- | :--- |
| `/` | [`HomePage`](src/pages/HomePage.tsx) | Snow-to-sun hero, latest Admin-saved calculator spotlight, 2×2 KPI grid, 4-tier stack, 35mm contact sheet |
| `/calculators` | [`CalculatorsPage`](src/pages/CalculatorsPage.tsx) | 7 synced calculators opening on the most recently saved Admin calculator (or `?calc=<id>`) |
| `/winter-hubs` | [`WinterHubsPage`](src/pages/WinterHubsPage.tsx) | Interactive Leaflet corridor map, waypoint dossier, hub comparator, Jan–Feb 2027 events, AAA gas chart |
| `/work` | [`WorkPage`](src/pages/WorkPage.tsx) | Filterable 15-platform non-courier directory, 2026 pay-band chart, and late-2026 skip list |
| `/playbook` | [`PlaybookPage`](src/pages/PlaybookPage.tsx) | Four-Horizon advance cadence, Anchor-First Corridor-Stack OS, Two-Pups kit, persistent 14-day checklist |
| `/taxes-compliance` | [`TaxesCompliancePage`](src/pages/TaxesCompliancePage.tsx) | IRS Pub. 463 itinerant rule, 2026 mileage & 1099 thresholds, multi-state map, auto insurance & MVR |
| `/journal` | [`JournalPage`](src/pages/JournalPage.tsx) | Published dispatches with `[calc:*]` / `[gallery:*]` embeds, 1-tap reactions, Clerk Trail Notes, calculator spotlight, pinned snapshot, 35mm gallery |
| `/family` | [`FamilyPage`](src/pages/FamilyPage.tsx) | Plain-English peace-of-mind brief with live math proof, pup standards, checkpoints, family posts & copy-to-text |
| `/sources` | [`SourcesPage`](src/pages/SourcesPage.tsx) | Categorized, searchable directory of all 178 verified research citations |
| `/admin/*` | [`AdminStudioPage`](src/pages/AdminStudioPage.tsx) | Clerk-gated Hijinks Studio: Snapshot Lab, Calculators Bridge, Route & POI Planner, Composer, Page Images & Media, Sheets/GitHub CMS |

---

## Local Development, Environment & Build

`package.json` invokes Vite and TypeScript directly via `node ./node_modules/...`, resolves Termux's native `esbuild` binary (`ESBUILD_BINARY_PATH`), binds `--host 0.0.0.0`, and overrides `rollup` with `@rollup/wasm-node` so builds succeed cleanly on Android/Termux, shared storage (`noexec`), and standard desktop/CI environments alike:

```bash
# Install dependencies
npm install

# Start local dev server (http://0.0.0.0:5173)
npm run dev

# Type-check and build production bundle (dist/)
npm run build

# Preview production build (http://0.0.0.0:4173)
npm run preview
```

### Optional Environment Variables (Clerk Admin Auth)

| Variable | Default / Behavior |
| :--- | :--- |
| `VITE_CLERK_PUBLISHABLE_KEY` | Optional Clerk publishable key (`pk_test_...` / `pk_live_...`). When unset, Clerk auth is bypassed so `/admin` opens directly in local dev. |
| `VITE_ADMIN_EMAILS` | Optional comma-separated list of authorized admin emails (defaults to `nick@ettilapse.com`; users with `publicMetadata.role === 'admin'` are also authorized). |

---

## Documentation Suite

- **[`CHANGELOG.md`](CHANGELOG.md)** — Chronological release history through `HEAD` (`86797cf`), tracking mobile Clerk Admin header polish, the 1-click Page Images Manager, Clerk auth & OSRM Route Planner, 7-calculator Studio & Sheets bridge, Asbury Park OG preview, Winter Hijinks rebrand, and initial Stitch scaffold.
- **[`docs/ADMIN_STUDIO.md`](docs/ADMIN_STUDIO.md)** — Dedicated operator & technical reference for **Hijinks Studio** (`/admin/*`), covering Clerk authentication, all 6 Studio tabs, Markdown/shortcode syntax, 1-click Page Images Manager, OSRM/Overpass Route Planner, Google Sheets schemas, GitHub-as-CMS live publishing, and troubleshooting.
- **[`docs/FEATURES.md`](docs/FEATURES.md)** — Comprehensive route-by-route feature & workflow guide covering all 10 routes, 7 calculators, OSRM/Overpass Route Planner, Page Images Manager, Clerk gate, and 35mm Photo Relic system.
- **[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)** — Technical architecture covering directory structure, `AppContext` + `pageImages` + `AdminRoutePlanner` state (`25` `localStorage` keys), Clerk auth wiring, Stitch Tailwind tokens, and Vercel SPA deployment.

---

## Installed Agent Skills (`.agents/skills/`)

- [`winter-hijinks-docs`](.agents/skills/winter-hijinks-docs/SKILL.md) — Documentation & release-notes guidelines for Winter Hijinks.
- [`frontend-design`](.agents/skills/frontend-design/SKILL.md) — Distinctive editorial UI design guidance.
- [`animate`](.agents/skills/animate/SKILL.md) — Purposeful motion design and animation polish.
- [`photo-relic-editorial`](.agents/skills/photo-relic-editorial/SKILL.md) — Editorial pattern pairing truthful 35mm photography with warm paper Photo Relic plates.
- [`web-maps-leaflet`](.agents/skills/web-maps-leaflet/SKILL.md) — Best-practice Leaflet initialization, custom `L.divIcon` markers, and clean teardown patterns.
