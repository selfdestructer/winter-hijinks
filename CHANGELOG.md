# Changelog

All notable changes to **Winter Hijinks** (`https://life.ettilapse.com`) in `/storage/emulated/0/dev/allmaps/winter-hijinks` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [2.2.1] — Mobile Admin Header Shortcut, Clerk Force Redirect & Studio Docs (`86797cf`)

### Fixed
- **Mobile Header Admin Button & Post-Login Redirect (`src/components/AppShell.tsx`, `src/components/AdminClerkGate.tsx`):** Made the signed-in **Admin** header shortcut visible on mobile viewports (`inline-flex`) and added `forceRedirectUrl="/admin"` to Clerk `<SignIn>` so admin logins reliably land in Hijinks Studio.

### Documentation
- **Dedicated Hijinks Studio Manual (`docs/ADMIN_STUDIO.md`):** Added a comprehensive operator and technical guide covering Clerk authentication, all 6 Studio tabs, `RichPostBody` shortcode syntax, `PageImagesManager`, OSRM/Overpass `AdminRoutePlanner`, Google Sheets TSV/CSV/Apps Script schemas, GitHub Contents API publishing, `localStorage` reset procedures, and troubleshooting, and synchronized `README.md`, `docs/FEATURES.md`, `docs/ARCHITECTURE.md`, and `.agents/skills/winter-hijinks-docs/SKILL.md`.

---

## [2.2.0] — Page Images Manager, Streamlined Header & Android Build Hardening (`1f55467`)

### Added
- **1-Click Site Page Images Manager (`src/components/PageImagesManager.tsx`, `src/utils/pageImages.ts`, `src/pages/AdminStudioPage.tsx`):** Added an external reactive store (`usePageImages` backed by `wh_page_images_v1` in `localStorage`) and embedded a 1-click replacement panel at the top of Hijinks Studio's **Media & Gallery Manager** tab for swapping the **Home Page Hero** (`/`), **For My Family Hero** (`/family`), and **Winter Hubs Banner** (`/winter-hubs`) via compressed device photo upload (`1400px`, JPEG `0.82`), Studio Gallery dropdown picker, or image URL, with per-slot default reset.
- **Android / Termux WASM & `esbuild` Build Support (`package.json`):** Added `@rollup/wasm-node` (`^4.24.0`) override for `rollup`, `ESBUILD_BINARY_PATH=${ESBUILD_BINARY_PATH:-$PREFIX/bin/esbuild}` fallback, and `--host 0.0.0.0` dev/preview flags.

### Changed
- **Dynamic Page Hero & Banner Slots (`src/pages/HomePage.tsx`, `src/pages/FamilyPage.tsx`, `src/pages/WinterHubsPage.tsx`):** Wired hero and corridor banner `<img>` elements to `usePageImages()` (`homeHero`, `familyHero`, `winterHubsBanner`).
- **Streamlined Public Header & Mobile "More" Sheet (`src/components/AppShell.tsx`):** Removed the header paw customizer trigger from the public top bar so global navigation focuses cleanly on the Weather Thaw Pill, Snowfall Toggle, **For My Family** switch, and Clerk **Login / Admin** controls, alongside a flush `h-14` mobile bottom tab bar and 6-route **More** drawer (`/journal`, `/family`, `/admin`, `/playbook`, `/taxes-compliance`, `/sources`).

---

## [2.1.0] — Clerk Admin Auth, OSRM Route & POI Planner & Auto-Publish Export (`f07213a`)

### Added
- **Clerk Admin Authentication (`@clerk/react`, `src/utils/clerkConfig.ts`, `src/components/AdminClerkGate.tsx`, `src/App.tsx`, `src/components/AppShell.tsx`):**
  - Wrapped the app in `<ClerkProvider>` when `VITE_CLERK_PUBLISHABLE_KEY` is configured (`IS_CLERK_CONFIGURED`), falling back gracefully to open local access when unset.
  - Added `<AdminClerkGate>` on `/admin/*` enforcing admin authorization via `publicMetadata.role === 'admin'` or `VITE_ADMIN_EMAILS` (defaulting to `nick@ettilapse.com`), with hash-routed `<SignIn>` for signed-out visitors and an `Admin Access Required` sign-out screen for non-admin accounts.
  - Added `HeaderClerkAuth` in `AppShell.tsx` displaying a tactile **Login** button when signed out and an **Admin** shortcut pill + Clerk `<UserButton />` when signed in.
- **Corridor Route, Street View & POI Map Planner (`src/components/AdminRoutePlanner.tsx`, `src/pages/AdminStudioPage.tsx`):**
  - Added the **Route & POI Map Planner** (`routes`) tab inside `/admin` with an interactive Leaflet map, live OSRM road geometry and leg distance/time/fuel calculations (`router.project-osrm.org` with `1.18×` Haversine fallback), OpenStreetMap Nominatim place search, 1-click Overpass API scouting for nearby dog parks, 24h vets, and campsites, interactive map-click modes (`Inspect`, `+ Click Map: Stop`, `+ Click Map: POI` across 6 categories), stop reordering, 360° Google Street View links, `localStorage` persistence (`wh_admin_route_stops_v1`, `wh_admin_route_pois_v1`), and **Export Route CSV**.

### Changed
- **Auto-Publish on Calculator Export (`src/pages/AdminStudioPage.tsx`):** Exporting active calculator rows via **Copy Active Calculator Bridge (TSV)**, **Active Calc CSV (Auto-Publishes)**, or **Send to Shared Google Sheet** now automatically runs `saveAndPublishCalculatorBridge(lastAdminCalculator, { pinSnapshot: true })` so visitor-facing spotlights and pinned snapshots always match exported spreadsheet rows.

---

## [2.0.0] — 7-Calculator Suite, Admin–Visitor–Sheets Bridge & `/journal` + `/admin` Studio CMS (`0717268`)

### Added
- **Expanded 7-Calculator Suite (`src/components/CalculatorSuite.tsx`, `src/utils/calculatorEngine.ts`, `src/components/calculators/`):**
  - Unified pure math engine across all 7 tools, adding **5. Corridor Route Fuel, Backhaul & Cash Runway** (`CorridorRunwayCalc.tsx`), **6. Monthly Non-Courier Platform Mix & Hourly Yield** (`GigMixCalc.tsx`), and **7. Fuel Purchase, Tank Range (`1/2`, `1/4` to Empty) & Work/Personal Mileage Logger** (`MileageTankCalc.tsx`), plus direct numeric self-input (`NumberInputField`) for fuel `$/gal`.
- **Admin ↔ Visitor ↔ Google Sheets Bridge (`src/components/PublishedCalculatorSpotlight.tsx`, `src/utils/sheetsExport.ts`, `src/context/AppContext.tsx`):**
  - Embedded all 7 calculators in `/admin`, added `saveAndPublishCalculatorBridge()` to publish the most recently saved calculator + values to `publishedBridge` (`wh_published_calc_bridge_v1` and `public/content/site-content.json`), surfaced `<PublishedCalculatorSpotlight />` on `/`, `/family`, `/journal`, and `/calculators`, and built TSV, CSV, and Google Apps Script `doPost(e)` webhook exports (`CalculatorBridge`, `Snapshots`, `TripLedger`, `MileageLog`).
- **Road Journal (`/journal`) & Hijinks Studio CMS (`/admin`) (`src/pages/JournalPage.tsx`, `src/pages/AdminStudioPage.tsx`, `src/components/RichPostBody.tsx`, `src/utils/imageCompressor.ts`):**
  - Added `/journal` with dual **Stories** and **Full Gallery** views, tag/search filtering, pinned calculator snapshot banners, lightbox inspection, and custom Markdown embeds (`[calc:latest]`, `[calc:<id>]`, `[snapshot:<id>]`, `[gallery:id1,id2,...]`).
  - Added `/admin` Studio with Overview & Snapshot Lab, 1-Minute Trip & Business Ledger Logger, split-pane Markdown + Block Composer, HTML5 `<canvas>` image resizer/compressor (`1280px` JPEG `0.82`), and browser-to-GitHub Contents API live publishing (`PUT public/content/site-content.json`).

### Fixed
- **Calculator Engine & Persistence Fixes (`src/utils/calculatorEngine.ts`, `src/components/calculators/*`, `src/context/AppContext.tsx`):**
  - Separated `weeklyFirewallSpend` from `weeklyImpulseLeak` so tightening `firewallCapPerStop` accurately increases `twelveWkImpulseSaved` and `netAfterPersonal`; normalized the 5-segment budget bar and wired live 12-week cash trajectory bars.
  - Added `canBreakEven = dailyNetDirect > 0` and zero-hour guards in `DailyStackCalc`, full Schedule SE (`$400` net threshold) + 50% SE + 20% QBI + Georgia 5% total-income checks in `TaxStatesCalc`, interactive N-day comparator in `LodgingCalc`, and aligned `wh_crew_v3` `localStorage` read/write keys.

---

## [0.4.0] — Asbury Park Winter 2025 Social Link Preview & `EXP 00 / 36` (`514f646`)

### Added
- **Asbury Park Open Graph & Twitter Card Preview (`index.html`, `public/images/asbury-park-winter-2025.jpg`):** Configured `og:*` and `twitter:card` (`summary_large_image`) metadata featuring `asbury-park-winter-2025.jpg`, `Winter Hijinks — Southbound with Rigatoni & Penne`, and the standfirst *"Fish heads to surface for some air & a little sun."*
- **Lead 35mm Roll Frame (`src/data/corridorStops.ts`):** Prepended `roll-00` (`EXP 00 / 36` — *Fish Heads to Surface for Some Air & a Little Sun*, Asbury Park, NJ · Atlantic Jetty) to `DEFAULT_PHOTO_JOURNAL` (5 default frames total).

---

## [0.3.0] — Winter Hijinks Rebrand & Rigatoni & Penne (`e192acb`)

### Changed
- **Project & Monogram Rebrand (`src/components/AppShell.tsx`, `package.json`, `index.html`):** Rebranded the application to **Winter Hijinks** (`WH` ochre monogram, `winter-hijinks` package/repo identity).
- **Crew Profile & Pup Names (`src/context/AppContext.tsx`, `src/components/CrewPersonalizerModal.tsx`):** Updated `DEFAULT_CREW` pup names to **Rigatoni** (`pupOneName`) and **Penne** (`pupTwoName`), initialized from `wh_crew_v3` in `localStorage`.

---

## [0.2.0] — SPA Routing, Citations & Public Deployment (`4211058`)

### Added
- **Vercel SPA Rewrites (`vercel.json`):** Added catch-all rewrite (`/(.*)` → `/index.html`) so direct route links (`/family`, `/calculators`, `/sources#src-N`) resolve cleanly on `https://life.ettilapse.com`.
- **Clickable Inline Citations (`src/components/Cite.tsx`):** Linked inline `[N]` research references directly to `/sources#src-N`.
- **Repository Hygiene (`.gitignore`):** Ignored `node_modules`, `dist`, `.DS_Store`, `*.local`, `.env`, `.env.*`, and `.vercel`.

---

## [0.1.0] — Initial 8-Route Stitch-Styled Release (`535ed02`)

### Added
- **8-Route Application (`src/App.tsx`):** Built `/`, `/calculators`, `/winter-hubs`, `/work`, `/playbook`, `/taxes-compliance`, `/family`, and `/sources` using React 18, TypeScript, Vite, Tailwind CSS (Google Stitch desert-topographic tokens), and Framer Motion.
- **Initial 4 Calculators, Leaflet Corridor Map, Snow Canvas & Citations:** Shipped Survival/Firewall, Daily Stack, 2026 Split Mileage/Tax, and Lodging calculators, 9-stop `CorridorMap.tsx` with **Drive South** playback, `SnowAtmosphere.tsx`, `PhotoRelicCard.tsx`, 15-platform work matrix, 14-day launch checklist, and 178 verified research citations.
