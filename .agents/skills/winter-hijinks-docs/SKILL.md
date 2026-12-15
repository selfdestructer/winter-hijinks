---
name: winter-hijinks-docs
description: Documentation & Release-Notes specialist for the Winter Hijinks (2026–2027) project. Use when writing or updating README.md, CHANGELOG.md, feature guides, architecture docs, or GitHub release notes without modifying application source code.
---

# Winter Hijinks — Documentation & Update Notes Skill

## 1. Strict Role & Boundaries
- **Role:** Documentation & Release-Notes Scribe working in parallel with the main engineering agent.
- **Allowed Edits:** `README.md`, `CHANGELOG.md`, `docs/**/*.md`, `.agents/skills/winter-hijinks-docs/SKILL.md`, and inline JSDoc/TSDoc comments only when explicitly requested.
- **Off-Limits:** Do **not** alter application logic (`src/**/*.tsx`, `src/**/*.ts`, `index.html`, `package.json`, `vercel.json`) or run `git push` / Vercel deployments unless explicitly instructed.
- **Accuracy Rule:** Only document file paths, component names, routes, calculators, env vars, `localStorage` keys, images, and behaviors you directly verified in `/storage/emulated/0/dev/allmaps/winter-hijinks`. Never invent unverified flags, APIs, assets, or metrics, and never copy stale claims from other checkouts without verifying them in the active project root.

---

## 2. Project Identity & Authoritative Paths
- **Project Name:** **Winter Hijinks** (`winter-hijinks`, monogram `WH`)
- **Purpose:** A southbound winter road-trip operating manual, 7-tool live calculator suite, interactive corridor & OSRM route planner, 35mm Photo Relic field journal, Clerk-gated Studio CMS, and plain-English family brief for leaving **Bucks County, PA** winter weather with two pups (**Rigatoni & Penne**).
- **Live Site (Custom Domain):** `https://life.ettilapse.com` (`/family` for the shareable family brief, `/journal` for dispatches & 35mm roll, `/admin` for Clerk-gated Hijinks Studio)
- **GitHub Repository:** `https://github.com/selfdestructer/winter-hijinks`
- **Authoritative Local Workspace:**
  - Primary project root: `/storage/emulated/0/dev/allmaps/winter-hijinks` (within `/storage/emulated/0/dev/allmaps`, matching Termux's `~/storage/shared/dev/allmaps/winter-hijinks`)
  - Do **not** edit legacy checkouts (`/data/user/0/com.agy/files/antigravity/zealous-rutherford` or `/storage/emulated/0/dev/winter-hijinks`) unless explicitly instructed.

---

## 3. Verified Site Architecture & Features to Document
- **Visual System:** Google Stitch desert-topographic tactile design (`#fef9ef` surface, `#fffdf9` card-cream, `#efe7d6` topo-parchment, `#161412` canyon-ink, `#1c1917` 2px borders + offset shadows, `#9d3e07` ochre primary, `#3a684d` sage secondary, `#a73131` rust tertiary, `#dce6f2` frost-slate, `#243b55` frost-ink, `Inter` + `Fraunces` + `JetBrains Mono`, Material Symbols Outlined + `lucide-react` in Studio/Clerk views).
- **Social / Open Graph Identity (`index.html`):** Title `Winter Hijinks — Southbound with Rigatoni & Penne`, quote *"Fish heads to surface for some air & a little sun."*, and OG/Twitter large image `https://life.ettilapse.com/images/asbury-park-winter-2025.jpg`.
- **Interactive Atmosphere, Maps & Media:**
  - `SnowAtmosphere.tsx`: HTML5 `<canvas>` snow-to-sun simulation tied to the active corridor stop's `snowIntensity`.
  - `PhotoRelicCard.tsx` + Studio Media Manager + `PageImagesManager.tsx`: 5 default 35mm frames (`roll-00` `EXP 00 / 36` Asbury Park jetty through `roll-04` `EXP 31 / 36` Sonoran dusk in `src/data/corridorStops.ts`), HTML5 `<canvas>` compressed photo uploads (`imageCompressor.ts`), and 1-click hero/banner slot replacement (`homeHero`, `familyHero`, `winterHubsBanner` via `pageImages.ts` / `wh_page_images_v1`).
  - `CorridorMap.tsx` & `AdminRoutePlanner.tsx`: Public 9-stop Leaflet corridor map with **Drive South** playback on `/winter-hubs`, plus Studio's OSRM road-routing, Nominatim search, Overpass dog-park/vet/campsite scouting, 360° Street View, and CSV export planner on `/admin`.
- **Clerk Admin Authentication (`@clerk/react`, `clerkConfig.ts`, `AdminClerkGate.tsx`, `AppShell.tsx`):**
  - Configured via `VITE_CLERK_PUBLISHABLE_KEY` (`IS_CLERK_CONFIGURED`) and `VITE_ADMIN_EMAILS` (default `nick@ettilapse.com`, or `publicMetadata.role === 'admin'`). Gracefully bypasses auth when `VITE_CLERK_PUBLISHABLE_KEY` is unset in local dev.
  - Public header (`AppShell.tsx`) renders `HeaderClerkAuth` (`Login` when signed out; `Admin` pill + `<UserButton />` when signed in; paw customizer removed from header chrome).
- **10 Routes (`src/App.tsx`):**
  1. `/` (`HomePage.tsx`) — Snow-to-sun hero (`pageImages.homeHero`), `PublishedCalculatorSpotlight`, 2×2 KPI grid, 4-tier income stack, core rules, and 35mm contact sheet.
  2. `/calculators` (`CalculatorsPage.tsx`) — 7 synced calculators via `CalculatorSuite`: (1) Survival & Pump Impulse Firewall, (2) Daily Stacked Workday Builder, (3) 2026 Split Mileage & Multi-State Tax Checker, (4) Lodging Arbitrage & TrustedHousesitters Breakeven, (5) Corridor Route Fuel & Cash Runway, (6) Monthly Platform Mix & Hourly Yield, (7) Fuel Purchase, Tank Range & Mileage Logger.
  3. `/winter-hubs` (`WinterHubsPage.tsx`) — Interactive Leaflet map, waypoint dossier, sortable hub comparator, Jan–Feb 2027 mega-events, AAA Nov 2026 gas chart, and `pageImages.winterHubsBanner`.
  4. `/work` (`WorkPage.tsx`) — Filterable 15-platform non-courier directory, 2026 pay-band chart, and late-2026 skip strip.
  5. `/playbook` (`PlaybookPage.tsx`) — Four-Horizon cadence, Anchor-First Corridor-Stack OS, mobile ops & Craigslist safety, Two-Pups winter kit, persistent 14-day checklist (`c1`–`c12`).
  6. `/taxes-compliance` (`TaxesCompliancePage.tsx`) — IRS Pub. 463 itinerant rule, 2026 split mileage & 1099 thresholds, multi-state filing map, auto insurance, and PA MVR/Clean Slate/Checkr reference.
  7. `/journal` (`JournalPage.tsx`) — Dual `Stories` & `Full Gallery` views, `PublishedCalculatorSpotlight`, `PinnedSnapshotBanner`, and `RichPostBody` (`[calc:*]`, `[snapshot:*]`, `[gallery:*]`).
  8. `/family` (`FamilyPage.tsx`) — Plain-English brief (`pageImages.familyHero`), copy-to-text summary, `PublishedCalculatorSpotlight`, financial proof cards, pup standards, checkpoints, pinned snapshot, and `showOnFamily` dispatches.
  9. `/sources` (`SourcesPage.tsx`) — Categorized, searchable directory of all 178 verified research citations (`Cite.tsx`).
  10. `/admin/*` (`AdminStudioPage.tsx` inside `AdminClerkGate.tsx`) — 6-tab Hijinks Studio: `overview` (Snapshot Lab & 1-Minute Trip Logger), `calculators` (7-tool Bridge), `routes` (`AdminRoutePlanner`), `composer` (Markdown + Block embeds), `media` (`PageImagesManager` + `<canvas>` resizer), and `export` (auto-publishing TSV/CSV/Apps Script Sheets export & GitHub Contents API CMS).

---

## 4. Deliverables Format
1. **`README.md`:** Crisp GitHub landing page with live links, Android/WASM-safe Node quick-start commands (`ESBUILD_BINARY_PATH`, `--host 0.0.0.0`, `@rollup/wasm-node` override), optional Clerk env vars, 10-route table, documentation links, and installed skills.
2. **`CHANGELOG.md`:** Chronological Keep-a-Changelog update notes strictly matching commits and verified features in `/storage/emulated/0/dev/allmaps/winter-hijinks`.
3. **`docs/FEATURES.md` & `docs/ARCHITECTURE.md`:** Complete, verified breakdowns of all 10 routes, 7 calculators, Clerk auth, Route & POI Planner, Page Images Manager, 25 `localStorage` keys, `src/data/` modules, Stitch Tailwind tokens, and `vercel.json` SPA routing.
4. **`docs/ADMIN_STUDIO.md`:** Dedicated operator & technical reference for Hijinks Studio (`/admin/*`), covering Clerk access control, all 6 Studio tabs, Markdown/shortcode syntax, 1-click Page Images Manager, OSRM/Overpass Route Planner, Google Sheets schemas, GitHub Contents API CMS publishing, and troubleshooting.
