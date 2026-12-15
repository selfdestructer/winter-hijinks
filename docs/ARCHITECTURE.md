# Winter Hijinks — Technical Architecture

**Winter Hijinks** (`winter-hijinks`, `package.json` v`2.0.0`) is a client-side React 18 + TypeScript + Vite single-page application (SPA) styled with Google Stitch desert-topographic Tailwind tokens, optional Clerk admin authentication, and browser-to-GitHub/Sheets publishing, deployed on Vercel (`https://life.ettilapse.com`).

---

## 1. Directory Structure

```text
/storage/emulated/0/dev/allmaps/winter-hijinks/
├── .agents/
│   └── skills/
│       ├── animate/SKILL.md
│       ├── frontend-design/SKILL.md
│       ├── photo-relic-editorial/SKILL.md
│       ├── web-maps-leaflet/SKILL.md
│       └── winter-hijinks-docs/SKILL.md
├── docs/
│   ├── ADMIN_STUDIO.md
│   ├── ARCHITECTURE.md
│   └── FEATURES.md
├── public/
│   ├── content/
│   │   └── site-content.json
│   └── images/
│       ├── asbury-park-winter-2025.jpg
│       ├── camp-coffee-journal.jpg
│       ├── desert-corridor-sunset.jpg
│       ├── hero-snow-to-sun.jpg
│       └── pups-copilots.jpg
├── src/
│   ├── components/
│   │   ├── calculators/
│   │   │   ├── CalcControls.tsx
│   │   │   ├── CorridorRunwayCalc.tsx
│   │   │   ├── DailyStackCalc.tsx
│   │   │   ├── GigMixCalc.tsx
│   │   │   ├── LodgingCalc.tsx
│   │   │   ├── MileageTankCalc.tsx
│   │   │   ├── SurvivalFirewallCalc.tsx
│   │   │   └── TaxStatesCalc.tsx
│   │   ├── AdminClerkGate.tsx
│   │   ├── AdminRoutePlanner.tsx
│   │   ├── AppShell.tsx
│   │   ├── CalculatorSuite.tsx
│   │   ├── Cite.tsx
│   │   ├── CorridorMap.tsx
│   │   ├── CrewPersonalizerModal.tsx
│   │   ├── PageImagesManager.tsx
│   │   ├── PhotoRelicCard.tsx
│   │   ├── PublishedCalculatorSpotlight.tsx
│   │   ├── RichPostBody.tsx
│   │   └── SnowAtmosphere.tsx
│   ├── context/
│   │   └── AppContext.tsx
│   ├── data/
│   │   ├── checklist.ts
│   │   ├── corridorStops.ts
│   │   ├── defaultSiteContent.ts
│   │   ├── platforms.ts
│   │   ├── sources.ts
│   │   └── types.ts
│   ├── pages/
│   │   ├── AdminStudioPage.tsx
│   │   ├── CalculatorsPage.tsx
│   │   ├── FamilyPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── JournalPage.tsx
│   │   ├── PlaybookPage.tsx
│   │   ├── SourcesPage.tsx
│   │   ├── TaxesCompliancePage.tsx
│   │   ├── WinterHubsPage.tsx
│   │   └── WorkPage.tsx
│   ├── utils/
│   │   ├── calculatorEngine.ts
│   │   ├── clerkConfig.ts
│   │   ├── imageCompressor.ts
│   │   ├── pageImages.ts
│   │   └── sheetsExport.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .gitignore
├── CHANGELOG.md
├── README.md
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

---

## 2. Tech Stack, Dependencies & Android/WASM Tooling ([`package.json`](../package.json))

### Runtime Dependencies
| Package | Version | Role in Codebase |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^18.3.1` | Core UI runtime (`React.StrictMode`, `useSyncExternalStore`, `createRoot`) |
| `react-router-dom` | `^6.28.0` | Client-side routing (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `Link`, `Navigate`, `useSearchParams`) |
| `@clerk/react` | `^6.22.1` | Conditional `<ClerkProvider>`, `<SignIn>`, `<SignOutButton>`, `<UserButton />`, `<Show>`, `useAuth`, `useUser` (`App.tsx`, `AppShell.tsx`, `AdminClerkGate.tsx`) |
| `framer-motion` | `^11.15.0` | `AnimatePresence` + `motion` transitions for mobile "More" drawer (`AppShell.tsx`), snow-thaw meter, and photo lightboxes (`HomePage.tsx`, `JournalPage.tsx`) |
| `leaflet` | `^1.9.4` | Imperative 2D maps, OpenStreetMap tiles, custom `L.divIcon` pins, polylines, and `flyTo`/`fitBounds` (`CorridorMap.tsx`, `AdminRoutePlanner.tsx`) |
| `lucide-react` | `^0.468.0` | Studio, Clerk gate, route planner, and Page Images Manager iconography (`AdminStudioPage.tsx`, `AdminClerkGate.tsx`, `AdminRoutePlanner.tsx`, `PageImagesManager.tsx`) |
| `recharts` | `^2.15.0` | `ResponsiveContainer`, `PieChart`, and `BarChart` (`SurvivalFirewallCalc.tsx`, `WinterHubsPage.tsx`, `WorkPage.tsx`) |

### Dev Dependencies & Overrides
| Package | Version | Role |
| :--- | :--- | :--- |
| `vite` / `@vitejs/plugin-react` | `^6.0.3` / `^4.3.4` | Dev server & Rollup production bundler |
| `typescript` | `^5.6.3` | Strict static type checking (`tsc --noEmit`) |
| `tailwindcss` / `postcss` / `autoprefixer` | `^3.4.17` / `^8.4.49` / `^10.4.20` | Utility-first styling with Google Stitch design tokens |
| `@types/react`, `@types/react-dom`, `@types/leaflet` | `^18.3.12`, `^18.3.1`, `^1.9.16` | TypeScript declarations |
| `overrides.rollup` | `npm:@rollup/wasm-node@^4.24.0` | Portable WASM Rollup backend for Android/ARM64/Termux builds |

### Android / Termux / `noexec`-Safe NPM Scripts
`package.json` invokes Node entrypoints directly without relying on `node_modules/.bin/` symlinks and resolves Termux's native `esbuild` binary automatically:
- `dev`: `ESBUILD_BINARY_PATH=${ESBUILD_BINARY_PATH:-$PREFIX/bin/esbuild} node ./node_modules/vite/bin/vite.js --host 0.0.0.0 --port 5173`
- `build`: `ESBUILD_BINARY_PATH=${ESBUILD_BINARY_PATH:-$PREFIX/bin/esbuild} node ./node_modules/typescript/bin/tsc --noEmit && ESBUILD_BINARY_PATH=${ESBUILD_BINARY_PATH:-$PREFIX/bin/esbuild} node ./node_modules/vite/bin/vite.js build`
- `preview`: `ESBUILD_BINARY_PATH=${ESBUILD_BINARY_PATH:-$PREFIX/bin/esbuild} node ./node_modules/vite/bin/vite.js preview --host 0.0.0.0 --port 4173`

---

## 3. Application Entry, Clerk Auth & Routing ([`src/App.tsx`](../src/App.tsx), [`src/utils/clerkConfig.ts`](../src/utils/clerkConfig.ts))

1. **Conditional Clerk Provider (`src/App.tsx` + `src/utils/clerkConfig.ts`):**
   - `CLERK_APP_ID` is `'app_3MtCFwkThLgWrGvZm04wLM7YkKG'`.
   - `CLERK_PUBLISHABLE_KEY` reads `import.meta.env.VITE_CLERK_PUBLISHABLE_KEY`. `IS_CLERK_CONFIGURED` validates `/^pk_(test|live)_[A-Za-z0-9]+/` (ignoring `YOUR_` / `...` placeholders).
   - `ADMIN_EMAILS` parses comma-separated `import.meta.env.VITE_ADMIN_EMAILS` (defaulting to `'nick@ettilapse.com'`). `isAdminUser(user)` returns `true` when `user.publicMetadata?.role === 'admin'` or any user email matches `ADMIN_EMAILS`.
   - When `IS_CLERK_CONFIGURED` is `true`, `<App />` wraps `<AppRoutes />` in `<ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} afterSignOutUrl="/">`; otherwise `<AppRoutes />` renders directly without requiring Clerk hooks or network calls in local development.
2. **10 Registered Routes (`AppRoutes`):**
   - `/` → `HomePage`
   - `/calculators` → `CalculatorsPage` (`<CalculatorSuite mode="visitor" />`)
   - `/winter-hubs` → `WinterHubsPage`
   - `/work` → `WorkPage`
   - `/playbook` → `PlaybookPage`
   - `/taxes-compliance` → `TaxesCompliancePage`
   - `/journal` → `JournalPage`
   - `/family` → `FamilyPage`
   - `/sources` → `SourcesPage`
   - `/admin/*` → `<AdminClerkGate><AdminStudioPage /></AdminClerkGate>` *(see [`docs/ADMIN_STUDIO.md`](ADMIN_STUDIO.md) for full Clerk, Studio CMS, and persistence reference)*
   - `*` → `<Navigate to="/" replace />`
3. **Scroll & Citation Hash Behavior:** `ScrollToTop` resets scroll on `pathname` changes; `SourcesPage` listens to `#src-N` hashes to expand all 178 sources, clear filters, highlight `#src-N`, and smooth-scroll into center view.

---

## 4. State Management & `localStorage` Persistence

Application state is managed across `AppProvider` (`src/context/AppContext.tsx`), the external `useSyncExternalStore` page-image store (`src/utils/pageImages.ts`), and Studio feature stores (`AdminRoutePlanner.tsx`, `AdminStudioPage.tsx`; detailed in [`docs/ADMIN_STUDIO.md`](ADMIN_STUDIO.md)). On mount, `AppProvider` fetches `/content/site-content.json` (`cache: 'no-cache'`) to merge remote posts, trip logs, snapshots, and gallery frames (respecting tombstone IDs in `wh_deleted_ids_v1`) and auto-syncs newer `calculatorBridge` saves (`remoteMs > lastSyncedMs && remoteMs >= localBridgeMs`).

### Complete Verified `localStorage` Key Registry (25 Keys)

| Key | Owner Module | Default / Fallback | Purpose |
| :--- | :--- | :--- | :--- |
| `wh_published_calc_bridge_v1` | `AppContext.tsx` | `DEFAULT_SITE_CONTENT.calculatorBridge` | Frozen Admin Save & Export state + active spotlight calculator |
| `wh_synced_calc_at_v1` | `AppContext.tsx` | — | ISO timestamp of last synced remote `calculatorBridge` |
| `wh_last_admin_calc_v1` | `AppContext.tsx` | `publishedBridge.activeCalculator` | Most recently active calculator tab in Admin |
| `tr_budget_v2` | `AppContext.tsx` | `DEFAULT_BUDGET` | All 19 survival, two-pup, impulse firewall, and fun fields |
| `tr_include_pups_v2` | `AppContext.tsx` | `true` | Toggles `pupMonthlyTotal` inside `totalCoreSurvival` |
| `tr_daily_blocks_v2` | `AppContext.tsx` | `DEFAULT_DAILY_BLOCKS` | Editable daily workday stack (4 default blocks) |
| `wh_tax_calc_v1` | `AppContext.tsx` | `DEFAULT_TAX_CALC` | 2026 split-year mileage, 1099 gross & multi-state stops |
| `wh_lodging_calc_v1` | `AppContext.tsx` | `DEFAULT_LODGING_CALC` | THS breakeven & N-day lodging arbitrage settings |
| `wh_corridor_calc_v1` | `AppContext.tsx` | `DEFAULT_CORRIDOR_CALC` | Corridor origin/dest route fuel & savings runway |
| `wh_gigmix_calc_v1` | `AppContext.tsx` | `DEFAULT_GIG_MIX_CALC` | Monthly 4-tier non-courier mix & hourly yield |
| `wh_mileage_calc_v1` | `AppContext.tsx` | `DEFAULT_MILEAGE_CALC` | Tank capacity, current gauge & fill-up / checkpoint entries |
| `tr_stop_idx_v2` | `AppContext.tsx` | `0` | Active corridor stop index (`0..8`) |
| `wh_crew_v3` | `AppContext.tsx` | `DEFAULT_CREW` (`Rigatoni` & `Penne`) | Custom pup names, rig name, departure town & note |
| `tr_user_photos_v2` | `AppContext.tsx` | `[]` | Up to 60 compressed Data URL or linked `PhotoJournalEntry` items |
| `wh_hidden_gallery_ids_v1` | `AppContext.tsx` | `[]` | Default photo IDs toggled hidden from the public gallery |
| `tr_checklist_v2` | `AppContext.tsx` | `['c4', 'c9']` | Completed 14-day pre-departure checklist item IDs |
| `wh_deleted_ids_v1` | `AppContext.tsx` | `[]` | Tombstone IDs preventing deleted items from re-merging from JSON |
| `wh_posts_v1` | `AppContext.tsx` | `DEFAULT_SITE_CONTENT.posts` | Studio blog/dispatch posts (published & drafts) |
| `wh_triplogs_v1` | `AppContext.tsx` | `DEFAULT_SITE_CONTENT.tripLogs` | Trip & business ledger entries |
| `wh_snapshots_v1` | `AppContext.tsx` | `DEFAULT_SITE_CONTENT.snapshots` | Captured calculator snapshots (including `pinnedToPublic`) |
| `wh_page_images_v1` | `pageImages.ts` | `DEFAULTS` (`homeHero`, `familyHero`, `winterHubsBanner`) | 1-click custom hero/banner overrides for `/`, `/family`, `/winter-hubs` |
| `wh_admin_route_stops_v1` | `AdminRoutePlanner.tsx` | 9 `CORRIDOR_STOPS` | Ordered stops in Studio's OSRM Route & POI Planner |
| `wh_admin_route_pois_v1` | `AdminRoutePlanner.tsx` | `[]` | Pinned & Overpass-scouted POIs in Studio's Route Planner |
| `wh_sheets_webhook_v1` | `AdminStudioPage.tsx` / `CalculatorSuite.tsx` | `''` | Google Apps Script Web App URL for 1-click Sheets push |
| `wh_gh_pat_remember_v1` | `AdminStudioPage.tsx` | `''` | Optional browser-only GitHub PAT when "Remember token" is checked |

---

## 5. Components, Utilities & Data Modules

### Components (`src/components/`)
| Component | Responsibility |
| :--- | :--- |
| [`AppShell.tsx`](../src/components/AppShell.tsx) | Global layout, sticky header (`ROUTE_META`, weather thaw pill, snow toggle, Family toggle, `HeaderClerkAuth` Login/Admin/`UserButton`), desktop 10-route nav & footer, flush `h-14` mobile bottom nav + 6-card Framer Motion "More" drawer |
| [`AdminClerkGate.tsx`](../src/components/AdminClerkGate.tsx) | Protects `/admin/*` via `@clerk/react` (`SignIn`, `SignOutButton`, `isAdminUser`); bypasses cleanly when `IS_CLERK_CONFIGURED` is `false` |
| [`AdminRoutePlanner.tsx`](../src/components/AdminRoutePlanner.tsx) | Studio Leaflet route planner with live OSRM road routing, Nominatim place search, Overpass API dog-park/vet/camp scouting, click-to-add Stop/POI, 360° Google Street View links, and CSV export |
| [`PageImagesManager.tsx`](../src/components/PageImagesManager.tsx) | 1-click hero/banner image replacer in Studio → Media for `homeHero`, `familyHero`, and `winterHubsBanner` (device upload, gallery picker, URL, reset) |
| [`CalculatorSuite.tsx`](../src/components/CalculatorSuite.tsx) | Shared 7-calculator container supporting `mode="visitor"` (`/calculators`) and `mode="admin"` (`/admin` Calculators Bridge) |
| [`PublishedCalculatorSpotlight.tsx`](../src/components/PublishedCalculatorSpotlight.tsx) | Front-facing card displaying the admin's most recently saved & exported calculator (`publishedBridge`) on `/`, `/family`, and `/journal` |
| [`RichPostBody.tsx`](../src/components/RichPostBody.tsx) | Custom Markdown + Hijinks shortcode renderer (`[calc:latest]`, `[calc:<id>]`, `[snapshot:<id>]`, `[gallery:id1,id2,...]`, `![caption](url)`) plus `PinnedSnapshotBanner` |
| [`SnowAtmosphere.tsx`](../src/components/SnowAtmosphere.tsx) | Full-width HTML5 `<canvas>` (`620px` max height) rendering diagonal snowfall scaled by `activeStop.snowIntensity` |
| [`CorridorMap.tsx`](../src/components/CorridorMap.tsx) | Public `/winter-hubs` Leaflet map with 9 `CORRIDOR_STOPS`, dashed spine/spur polylines, traveled progress overlay, `Drive South` playback, and weather/pup HUD |
| [`PhotoRelicCard.tsx`](../src/components/PhotoRelicCard.tsx) | 35mm editorial card pairing a `4:3` photograph with a `.film-grain` metadata plate and 4 SVG `RelicMark` glyphs (`horizon`, `pawtrail`, `camp`, `canyon`) |
| [`CrewPersonalizerModal.tsx`](../src/components/CrewPersonalizerModal.tsx) | Standalone modal component for editing `CrewProfile` fields and `FileReader` photo uploads (retained in `src/components/`, superseded in global header chrome by Studio Media & `PageImagesManager`) |
| [`Cite.tsx`](../src/components/Cite.tsx) | Superscript `[N]` `<Link>` navigating to `/sources#src-N` |

### Utilities (`src/utils/`)
| Module | Exports & Responsibility |
| :--- | :--- |
| [`calculatorEngine.ts`](../src/utils/calculatorEngine.ts) | Pure math engine (`computeCoreMetrics`, `computeTaxMetrics`, `computeLodgingMetrics`, `computeCorridorMetrics`, `computeGigMixMetrics`, `computeMileageMetrics`, `buildPublishedCalculatorSummary`, `buildPublishedCalculatorBridge`, `IRS_MILEAGE_RATE_2026_H1`/`H2`) |
| [`clerkConfig.ts`](../src/utils/clerkConfig.ts) | `CLERK_APP_ID`, `CLERK_PUBLISHABLE_KEY`, `IS_CLERK_CONFIGURED`, `ADMIN_EMAILS`, and `isAdminUser()` |
| [`pageImages.ts`](../src/utils/pageImages.ts) | `PAGE_IMAGE_SLOTS`, `usePageImages()` (`useSyncExternalStore`), `setPageImage()`, and `resetPageImage()` |
| [`sheetsExport.ts`](../src/utils/sheetsExport.ts) | `APPS_SCRIPT_SNIPPET` (`doPost(e)` for `CalculatorBridge`, `Snapshots`, `TripLedger`, `MileageLog`), `buildCalculatorBridgeRows()`, `buildMileageLogRows()`, `dispatchToSheetsWebhook()`, `escapeCsvCell()` |
| [`imageCompressor.ts`](../src/utils/imageCompressor.ts) | HTML5 `<canvas>` JPEG compressor (`compressImageFile`), UTF-8 Base64 encoder for GitHub API (`encodeUtf8ToBase64`), `slugifyTitle`, `triggerTextDownload`, `copyToClipboardSafe` |

### Data Modules (`src/data/`)
| Module | Exports & Structure |
| :--- | :--- |
| [`types.ts`](../src/data/types.ts) | Domain interfaces for stops, calculators, `PublishedCalculatorBridge`, `BlogPost` (including optional Block Builder types `PostBlock`/`PostTheme`), `TripLogEntry`, `CalculatorSnapshot`, `SiteContentPayload`, `BudgetState`, `CrewProfile` |
| [`corridorStops.ts`](../src/data/corridorStops.ts) | `CORRIDOR_STOPS` (9 stops `order: 0..8`), `DEFAULT_PHOTO_JOURNAL` (5 frames `roll-00` `EXP 00 / 36` Asbury Park through `roll-04` `EXP 31 / 36` Quartzsite), `AAA_GAS_NOV_2026` (6 rows) |
| [`defaultSiteContent.ts`](../src/data/defaultSiteContent.ts) | `DEFAULT_SITE_CONTENT` seed payload (Asbury Park lead dispatch, Bucks County prep trip log, `snap-launch-baseline-2026` pinned snapshot, default `calculatorBridge`) |
| [`platforms.ts`](../src/data/platforms.ts) | `DEFAULT_DAILY_BLOCKS` (4 blocks), `PLATFORM_MATRIX` (15 platforms), `SKIP_IN_2026` (4 warnings), `PAY_BANDS_2026` (6 pay bands) |
| [`checklist.ts`](../src/data/checklist.ts) | `FOUR_HORIZONS` (4 horizons), `LAUNCH_CHECKLIST_PHASES` (4 phases, 12 items `c1`–`c12`), `STATE_TAX_RULES` (3 state tax tiers) |
| [`sources.ts`](../src/data/sources.ts) | `ALL_SOURCES` — 178 numbered research citations auto-categorized by `classifySource(num, url)` |

---

## 6. Design System & Styling ([`tailwind.config.js`](../tailwind.config.js), [`src/index.css`](../src/index.css))

- **Google Stitch Color Tokens:**
  - **Surfaces & Parchment:** `surface` (`#fef9ef`), `card-cream` (`#fffdf9`), `surface-container-low` (`#f8f3e9`), `surface-container` (`#f2ede3`), `topo-parchment` (`#efe7d6`), `track-tan` (`#d6cbb8`).
  - **Ink & Borders:** `canyon-ink` (`#161412`), `ink-border` (`#1c1917`), `on-surface` (`#1d1c16`), `on-surface-variant` (`#57423a`).
  - **Accents & Atmosphere:** Ochre `primary` (`#9d3e07`) / `primary-fixed` (`#ffdbcd`), Sage `secondary` (`#3a684d`) / `secondary-container` (`#b9ebc9`), Rust `tertiary` (`#a73131`), and Snow `frost-slate` (`#dce6f2`) / `frost-ink` (`#243b55`).
- **Typography & Tactile Utilities:** `Inter` (`font-sans`), `Fraunces` (`font-serif`), `JetBrains Mono` (`font-mono`), Google **Material Symbols Outlined**, plus `lucide-react` inside Studio/Clerk components; `.tactile-card`, `.tactile-parchment`, `.tactile-ink`, `.tactile-pill` (`2px solid #1c1917` borders + offset shadows), `.stitch-slider`, and `.film-grain`.

---

## 7. Build, Bundle Splitting, Social Metadata & Deployment

- **Vite Config ([`vite.config.ts`](../vite.config.ts)):** Splits third-party vendor bundles into `vendor-react` (`react`, `react-dom`, `react-router-dom`), `vendor-charts` (`recharts`), `vendor-map` (`leaflet`), and `vendor-motion` (`framer-motion`). (`package.json` scripts override `--host 0.0.0.0` at runtime.)
- **HTML Shell & Open Graph Preview ([`index.html`](../index.html)):**
  - `<title>`: `Winter Hijinks — Southbound with Rigatoni & Penne`
  - Description & social copy: *"“Fish heads to surface for some air & a little sun.” Leaving Bucks County, PA for warm southern sun with Rigatoni & Penne — live budget math, interactive route map, and family safety plan."*
  - Open Graph (`og:image`, `og:image:secure_url`) and Twitter Card (`summary_large_image`, `twitter:image`) point to `https://life.ettilapse.com/images/asbury-park-winter-2025.jpg`, with `theme-color` `#9d3e07` and canonical URL `https://life.ettilapse.com/`.
- **Static Imagery (`public/images/`):** `asbury-park-winter-2025.jpg`, `hero-snow-to-sun.jpg`, `pups-copilots.jpg`, `camp-coffee-journal.jpg`, `desert-corridor-sunset.jpg`.
- **Vercel SPA Routing ([`vercel.json`](../vercel.json)):** Rewrites `/(.*)` → `/index.html` so deep links (`/family`, `/journal`, `/admin`, `/calculators?calc=tax`, `/sources#src-139`) resolve cleanly on `https://life.ettilapse.com`.
