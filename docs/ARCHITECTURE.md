# Winter Hijinks — Technical Architecture

**Winter Hijinks** (`winter-hijinks`, `package.json` v`2.0.0`) is a client-side React 18 + TypeScript + Vite single-page application (SPA) styled with Google Stitch desert-topographic Tailwind tokens and deployed as static assets on Vercel (`https://life.ettilapse.com`).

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
│   │   ├── AppShell.tsx
│   │   ├── CalculatorSuite.tsx
│   │   ├── Cite.tsx
│   │   ├── CorridorMap.tsx
│   │   ├── CrewPersonalizerModal.tsx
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
│   │   ├── imageCompressor.ts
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

## 2. Tech Stack & Dependencies ([`package.json`](../package.json))

### Runtime Dependencies
| Package | Version | Role in Codebase |
| :--- | :--- | :--- |
| `react` | `^18.3.1` | Core UI runtime (`React.StrictMode` in `src/main.tsx`) |
| `react-dom` | `^18.3.1` | DOM mount (`createRoot`) |
| `react-router-dom` | `^6.28.0` | Client-side routing (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `Link`, `Navigate`, `useLocation`, `useNavigate`) |
| `framer-motion` | `^11.15.0` | `AnimatePresence` + `motion` animations for mobile "More" sheet (`AppShell.tsx`), snow-thaw meter, and photo lightbox (`HomePage.tsx`) |
| `leaflet` | `^1.9.4` | 2D interactive corridor map, OpenStreetMap tiles, custom `L.divIcon` markers, polylines, and `flyTo`/`fitBounds` (`CorridorMap.tsx`) |
| `lucide-react` | `^0.468.0` | Studio UI icons (`AdminStudioPage.tsx`) |
| `recharts` | `^2.15.0` | `ResponsiveContainer`, `PieChart`, and `BarChart` across `SurvivalFirewallCalc.tsx`, `WinterHubsPage.tsx`, and `WorkPage.tsx` |

### Dev Dependencies & Tooling
| Package | Version | Role |
| :--- | :--- | :--- |
| `vite` | `^6.0.3` | Dev server & Rollup production bundler |
| `@vitejs/plugin-react` | `^4.3.4` | React Fast Refresh & JSX transform |
| `typescript` | `^5.6.3` | Strict static type checking (`tsc --noEmit`) |
| `tailwindcss` | `^3.4.17` | Utility-first styling with Stitch design tokens |
| `postcss` / `autoprefixer` | `^8.4.49` / `^10.4.20` | CSS processing (`postcss.config.js`) |
| `@types/react`, `@types/react-dom`, `@types/leaflet` | `^18.3.12`, `^18.3.1`, `^1.9.16` | TypeScript declarations |

### Android / `noexec`-Safe NPM Scripts
`package.json` invokes Node entrypoints directly rather than relying on `node_modules/.bin/` symlinks:
- `dev`: `ESBUILD_BINARY_PATH=${ESBUILD_BINARY_PATH:-$PREFIX/bin/esbuild} node ./node_modules/vite/bin/vite.js --host 0.0.0.0 --port 5173`
- `build`: `ESBUILD_BINARY_PATH=${ESBUILD_BINARY_PATH:-$PREFIX/bin/esbuild} node ./node_modules/typescript/bin/tsc --noEmit && ESBUILD_BINARY_PATH=${ESBUILD_BINARY_PATH:-$PREFIX/bin/esbuild} node ./node_modules/vite/bin/vite.js build`
- `preview`: `ESBUILD_BINARY_PATH=${ESBUILD_BINARY_PATH:-$PREFIX/bin/esbuild} node ./node_modules/vite/bin/vite.js preview --host 0.0.0.0 --port 4173`

---

## 3. Application Entry & Routing ([`src/main.tsx`](../src/main.tsx), [`src/App.tsx`](../src/App.tsx))

1. `src/main.tsx` mounts `<App />` into `#root` inside `<React.StrictMode>` and imports `./index.css` (which pulls in `leaflet/dist/leaflet.css` before Tailwind layers).
2. `src/App.tsx` composes:
   ```tsx
   <BrowserRouter>
     <AppProvider>
       <ScrollToTop />
       <AppShell>
         <Routes> ... </Routes>
       </AppShell>
     </AppProvider>
   </BrowserRouter>
   ```
3. **Registered Routes:**
   - `/` → `HomePage`
   - `/calculators` → `CalculatorsPage` (defaults to `publishedBridge.activeCalculator` or `?calc=<id>`)
   - `/winter-hubs` → `WinterHubsPage`
   - `/work` → `WorkPage`
   - `/playbook` → `PlaybookPage`
   - `/taxes-compliance` → `TaxesCompliancePage`
   - `/journal` → `JournalPage`
   - `/family` → `FamilyPage`
   - `/sources` → `SourcesPage`
   - `/admin` → `AdminStudioPage`
   - `*` → `<Navigate to="/" replace />`
4. **Scroll & Anchor Behavior:** `ScrollToTop` runs `window.scrollTo({ top: 0, behavior: 'auto' })` whenever `location.pathname` changes. When navigating via an inline `<Cite num={N} />` link (`/sources#src-N`), `SourcesPage` listens to `location.hash`, expands all 178 entries, clears active filters, highlights `src-N`, and calls `el.scrollIntoView({ behavior: 'smooth', block: 'center' })` after `120 ms`.

---

## 4. State Management, Calculator Engine & Bridge ([`src/context/AppContext.tsx`](../src/context/AppContext.tsx), [`src/utils/calculatorEngine.ts`](../src/utils/calculatorEngine.ts))

Shared application state is centralized in `AppProvider` and accessed via `useApp()`. On mount, `AppProvider` fetches `/content/site-content.json` and syncs newer remote `calculatorBridge` payloads (`remoteMs > lastSyncedMs && remoteMs >= localBridgeMs`) so visitors see the most recently saved & exported admin calculator and values.

### Persisted `localStorage` Keys

| State Slice | Key | Default Value | Notes |
| :--- | :--- | :--- | :--- |
| `publishedBridge` | `wh_published_calc_bridge_v1` | `DEFAULT_SITE_CONTENT.calculatorBridge` | Frozen Admin Save & Export state + `activeCalculator` spotlight |
| `lastSyncedCalcAt` | `wh_synced_calc_at_v1` | — | ISO timestamp of last synced remote `calculatorBridge` |
| `lastAdminCalculator` | `wh_last_admin_calc_v1` | `publishedBridge.activeCalculator` | Tracks most recently active calculator tab in Admin |
| `budget` | `tr_budget_v2` | `DEFAULT_BUDGET` | All 19 survival, pup, impulse firewall, and fun fields |
| `includePupsInCore` | `tr_include_pups_v2` | `true` | Toggles `pupMonthlyTotal` inside `totalCoreSurvival` |
| `dailyBlocks` | `tr_daily_blocks_v2` | `DEFAULT_DAILY_BLOCKS` | Editable daily workday stack (4 default blocks) |
| `taxCalc` | `wh_tax_calc_v1` | `DEFAULT_TAX_CALC` | Split-year mileage, 1099 gross & multi-state stops |
| `lodgingCalc` | `wh_lodging_calc_v1` | `DEFAULT_LODGING_CALC` | THS breakeven & N-day lodging arbitrage settings |
| `corridorCalc` | `wh_corridor_calc_v1` | `DEFAULT_CORRIDOR_CALC` | Corridor origin/dest route fuel & savings runway |
| `gigMixCalc` | `wh_gigmix_calc_v1` | `DEFAULT_GIG_MIX_CALC` | Monthly 4-tier non-courier mix & yield parameters |
| `mileageCalc` | `wh_mileage_calc_v1` | `DEFAULT_MILEAGE_CALC` | Tank capacity, gauge level & fuel purchase / tank checkpoint entries |
| `activeStopIndex` | `tr_stop_idx_v2` | `0` | Clamped to `0 <= v < CORRIDOR_STOPS.length` |
| `crew` | `wh_crew_v3` | `DEFAULT_CREW` (`Rigatoni` & `Penne`) | Custom pup names, rig name, departure town, and departure note |
| `userPhotos` | `tr_user_photos_v2` | `[]` | Capped at 60 compressed Data URL entries |
| `checkedIds` | `tr_checklist_v2` | `['c4', 'c9']` | Completed 14-day checklist IDs |
| `posts` / `tripLogs` / `snapshots` | `wh_posts_v1` / `wh_triplogs_v1` / `wh_snapshots_v1` | `DEFAULT_SITE_CONTENT` | Studio CMS posts, trip logs & pinned snapshots |

### Unified Calculator Engine (`src/utils/calculatorEngine.ts`)
`calculatorEngine.ts` exposes pure calculation helpers (`computeCoreMetrics`, `computeTaxMetrics`, `computeLodgingMetrics`, `computeCorridorMetrics`, `computeGigMixMetrics`, `computeMileageMetrics`, `buildPublishedCalculatorSummary`, `buildPublishedCalculatorBridge`) consumed uniformly by `AppContext`, `CalculatorSuite`, `PublishedCalculatorSpotlight`, `RichPostBody`, and `sheetsExport.ts`.

---

## 5. Components & Data Modules

### Core Components (`src/components/`)
| Component | Responsibility |
| :--- | :--- |
| [`AppShell.tsx`](../src/components/AppShell.tsx) | Global layout, sticky header (`ROUTE_META`, thaw pill, snow toggle, Family button, Crew button), desktop 8-route nav & footer, mobile fixed bottom tab bar (`h-[72px]`) + Framer Motion "More" drawer |
| [`SnowAtmosphere.tsx`](../src/components/SnowAtmosphere.tsx) | Full-width HTML5 `<canvas>` (`620px` max height) rendering diagonal frost snowfall scaled by `activeStop.snowIntensity`, honoring `prefers-reduced-motion` |
| [`CorridorMap.tsx`](../src/components/CorridorMap.tsx) | Imperative Leaflet map with OSM tiles, 3 static dashed route polylines + 1 dynamic traveled polyline, custom HTML `L.divIcon` markers, tooltips, `Drive South` (`2,400 ms` interval), `Full US` `fitBounds`, floating HUD, and clean `map.off(); map.remove();` teardown |
| [`PhotoRelicCard.tsx`](../src/components/PhotoRelicCard.tsx) | 35mm editorial card pairing a `4:3` image with a `.film-grain` metadata plate and 4 inline SVG `RelicMark` glyphs (`horizon`, `pawtrail`, `camp`, `canyon`) |
| [`CrewPersonalizerModal.tsx`](../src/components/CrewPersonalizerModal.tsx) | Modal for editing `CrewProfile` fields and uploading client-side photos (`<= 4,000,000` bytes via `FileReader.readAsDataURL`) stamped with active stop coordinates/temp |
| [`Cite.tsx`](../src/components/Cite.tsx) | Superscript `[N]` `<Link>` navigating to `/sources#src-N` |

### Data Modules (`src/data/`)
| Module | Exports | Structure & Size |
| :--- | :--- | :--- |
| [`types.ts`](../src/data/types.ts) | `TaxTier`, `CorridorStop`, `DailyBlock`, `PlatformEntry`, `PhotoJournalEntry`, `BudgetState`, `CrewProfile` | Shared domain interfaces |
| [`corridorStops.ts`](../src/data/corridorStops.ts) | `CORRIDOR_STOPS`, `DEFAULT_PHOTO_JOURNAL`, `AAA_GAS_NOV_2026` | 9 corridor stops (`order: 0..8`), 4 default photo frames (`EXP 01 / 36`–`EXP 31 / 36`), 6-row Nov 2026 gas dataset |
| [`platforms.ts`](../src/data/platforms.ts) | `DEFAULT_DAILY_BLOCKS`, `PLATFORM_MATRIX`, `SKIP_IN_2026`, `PAY_BANDS_2026` | 4 workday blocks, 15 non-courier platforms, 4 skip warnings, 6 hourly pay bands |
| [`checklist.ts`](../src/data/checklist.ts) | `ChecklistPhase`, `FOUR_HORIZONS`, `LAUNCH_CHECKLIST_PHASES`, `STATE_TAX_RULES` | 4 advance-planning horizons, 4 checklist phases (12 items `c1`–`c12`), 3 state tax tiers |
| [`sources.ts`](../src/data/sources.ts) | `SourceEntry`, `ALL_SOURCES` | 178 numbered citations (`RAW_SOURCES`) auto-categorized by `classifySource(num, url)` in precedence order: `Taxes & Mileage` → `Insurance & Screening` → `Lodging & Events` → `Tools & Fuel` → `Platforms & Pay` |

---

## 6. Design System & Styling ([`tailwind.config.js`](../tailwind.config.js), [`src/index.css`](../src/index.css))

### Google Stitch Color Tokens
- **Surfaces & Parchment:** `surface` / `background` / `surface-bright` (`#fef9ef`), `card-cream` (`#fffdf9`), `surface-container-low` (`#f8f3e9`), `surface-container` (`#f2ede3`), `topo-parchment` (`#efe7d6`), `surface-container-high` (`#ede8de`), `surface-container-highest` / `surface-variant` (`#e7e2d8`), `surface-dim` (`#dedad0`), `track-tan` (`#d6cbb8`).
- **Ink & Borders:** `canyon-ink` (`#161412`), `ink-border` (`#1c1917`), `on-surface` / `on-background` (`#1d1c16`), `inverse-surface` (`#32302a`), `on-surface-variant` (`#57423a`), `outline` (`#8a7268`), `outline-variant` (`#ddc0b5`).
- **Semantic Accents:**
  - **Ochre Primary:** `primary` (`#9d3e07`), `primary-container` (`#bd5621`), `primary-fixed` (`#ffdbcd`), `primary-fixed-dim` (`#ffb596`), `on-primary-fixed` (`#360f00`).
  - **Sage Secondary:** `secondary` (`#3a684d`), `secondary-container` (`#b9ebc9`), `secondary-fixed` (`#bceecc`), `secondary-fixed-dim` (`#a0d2b1`), `on-secondary-container` (`#3e6c51`).
  - **Rust Tertiary / Error:** `tertiary` (`#a73131`), `tertiary-container` (`#c94947`), `tertiary-fixed` (`#ffdad7`), `error` (`#ba1a1a`).
  - **Snow Atmosphere:** `frost-slate` (`#dce6f2`), `frost-ink` (`#243b55`).

### Typography, Elevation & Custom CSS
- **Fonts (`index.html` + `tailwind.config.js`):** `Inter` (`font-sans`), `Fraunces` (`font-serif`), `JetBrains Mono` (`font-mono`), plus Google **Material Symbols Outlined** (`.material-symbols-outlined` / `.material-symbols-filled`).
- **Custom Type Scale:** `display-lg` (`48/54`), `display-lg-mobile` (`30/36`), `headline-lg` (`36/42`), `headline-lg-mobile` (`28/34`), `headline-md` (`24/30`), `headline-sm` (`18/24`), `kpi-lg` (`30/36`), `kpi-md` (`20/26`), `body-lg` (`18/28`), `body-md` (`15/24`), `body-sm` (`14/20`), `label-md` (`12/16`), `label-sm` (`11/14`).
- **Tactile Utilities (`src/index.css`):**
  - `.tactile-card`, `.tactile-parchment`, `.tactile-ink`, `.tactile-pill` (with active press translate) using `2px solid #1c1917` borders and hard offset shadows (`tactile-lg` `4px 4px`, `tactile-md` `3px 3px`, `tactile-sm` `2px 2px`, `tactile-ochre`, `tactile-sage`).
  - Custom range input styling (`input[type="range"].stitch-slider` with ochre default and `.sage` variant).
  - Global body topographic radial background, `.film-grain` dot texture, `.no-scrollbar`, safe-area helpers (`.pt-safe`, `.pb-safe`), Leaflet sepia tile filter & tactile popup styling, and a global `@media (prefers-reduced-motion: reduce)` override.

---

## 7. Build, Bundle Splitting & Deployment

### Vite Configuration ([`vite.config.ts`](../vite.config.ts))
- Dev server pinned to `127.0.0.1:5173`.
- Rollup `manualChunks` splits heavy third-party libraries into four cacheable vendor chunks:
  - `vendor-react`: `react`, `react-dom`, `react-router-dom`
  - `vendor-charts`: `recharts`
  - `vendor-map`: `leaflet`
  - `vendor-motion`: `framer-motion`

### TypeScript ([`tsconfig.json`](../tsconfig.json))
- Targets `ES2020`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `strict: true`, `noEmit: true`, `isolatedModules: true`, scoped to `src`.

### HTML Shell ([`index.html`](../index.html)) & Static Assets (`public/images/`)
- Sets `viewport-fit=cover`, page `<title>` (`Winter Hijinks — Southbound Road-Trip & Pup Playbook (2026–2027)`), `<meta name="description">`, Open Graph (`og:*`) and Twitter/X Card (`summary_large_image`) tags pointing to `https://life.ettilapse.com/images/hero-snow-to-sun.jpg`, `theme-color` (`#9d3e07`), canonical link (`https://life.ettilapse.com/`), and Google Fonts / Material Symbols `<link>` tags.
- Static imagery served from `public/images/`: `hero-snow-to-sun.jpg`, `pups-copilots.jpg`, `camp-coffee-journal.jpg`, `desert-corridor-sunset.jpg`.

### Vercel SPA Routing ([`vercel.json`](../vercel.json))
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```
Routes all direct deep links (`/family`, `/calculators`, `/winter-hubs`, `/sources#src-139`) to `index.html` so React Router resolves them cleanly on `https://life.ettilapse.com`.

---

## 8. Installed Agent Skills (`.agents/skills/`)

Verified project-local skills in `/storage/emulated/0/dev/allmaps/winter-hijinks/.agents/skills/`:
- `winter-hijinks-docs` — Documentation & release-notes standards for this repository.
- `frontend-design` — Intentional editorial UI design guidance.
- `animate` — Purposeful motion design and transition budgets.
- `photo-relic-editorial` — 35mm photograph + warm paper Photo Relic card composition.
- `web-maps-leaflet` — Leaflet initialization, `L.divIcon`, and clean unmount patterns.

