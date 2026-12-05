# Changelog

All notable changes to **Winter Hijinks** (`https://life.ettilapse.com`) in this checkout are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

### Fixed
- **Pump Impulse Firewall & Cashflow Math (`src/utils/calculatorEngine.ts`):** Separated `weeklyFirewallSpend` (capped pump spend deducted from cashflow) from `weeklyImpulseLeak` (excess spend *saved* by the firewall), so tightening `firewallCapPerStop` correctly increases `twelveWkImpulseSaved` and `netAfterPersonal`.
- **12-Week Trajectory & Dollar Distribution (`src/components/calculators/SurvivalFirewallCalc.tsx`):** Replaced static SVG bars with live `weeklyTrajectory` cumulative cash bars and normalized the 5-segment allocation bar so deficit months never overflow 100%.
- **Daily Stack Break-Even & Hourly Guards (`src/utils/calculatorEngine.ts`, `src/components/calculators/DailyStackCalc.tsx`):** Handled `dailyNetDirect <= 0` (`canBreakEven: false`, `freeDaysPerMonth: 0`) and exact `dailyHours > 0` division instead of clamping to `0.5` or returning `0.0 days`.
- **2026 Tax & Multi-State Checker (`src/utils/calculatorEngine.ts`, `src/components/calculators/TaxStatesCalc.tsx`):** Checked Georgia's 5% buffer against total annual income (`Math.max(gross1099Annual, totalStateGross)`), triggered 1-day states on `days > 0 || gross > 0`, enforced Schedule SE `$400` threshold on `92.35%` net earnings, and added 50% SE + 20% QBI + Federal standard deduction & 1040-ES quarterly estimates.
- **TrustedHousesitters Breakeven & Default Snapshot (`src/components/calculators/LodgingCalc.tsx`, `src/data/defaultSiteContent.ts`, `public/content/site-content.json`):** Clarified Premium breakevens vs. Standard (8→6 sits) and Basic (11→8 sits), made the N-day lodging comparator interactive, and updated `snap-launch-baseline-2026` to match computed default formulas.
- **Crew Persistence Key Mismatch (`src/context/AppContext.tsx`):** Aligned `crew` `localStorage` writes to `wh_crew_v3` (matching its read key) so custom pup, rig, and departure edits persist across reloads.
- **Backdrop Blur Utility (`src/components/AppShell.tsx`, `src/pages/HomePage.tsx`):** Replaced undefined Tailwind v3 `backdrop-blur-xs` classes with valid `backdrop-blur-sm`.
- **Shared 2026 IRS Mileage Rate Constants (`src/utils/calculatorEngine.ts`, `src/context/AppContext.tsx`):** Exported `IRS_MILEAGE_RATE_2026_H1` (`0.725`) and `IRS_MILEAGE_RATE_2026_H2` (`0.76`) from the unified calculator engine.

### Added
- **Admin ↔ Visitor ↔ Google Sheets Calculator Bridge (`src/components/CalculatorSuite.tsx`, `src/components/PublishedCalculatorSpotlight.tsx`, `src/pages/AdminStudioPage.tsx`, `src/utils/sheetsExport.ts`):** Added the full 7-calculator suite directly inside `/admin` (`Calculators Bridge` tab), `saveAndPublishCalculatorBridge()` to lock the admin's most recently used calculator and newest values into `publishedBridge` + `public/content/site-content.json`, front-facing spotlights on `/`, `/family`, `/journal`, and `/calculators`, and Google Sheets export (`CalculatorBridge`, `Snapshots`, `TripLedger`, `MileageLog`) via TSV, CSV, and Apps Script webhook.
- **3 New Calculators (`src/components/calculators/`):**
  - `5. Route Fuel & Runway` (`CorridorRunwayCalc.tsx`): Segment AAA gas cost, backhaul offset, savings runway, and hub gas/tax comparison.
  - `6. Platform Mix & Yield` (`GigMixCalc.tsx`): Monthly 4-tier non-courier mix yielding true net $/hr and floor coverage with 1-click budget sync.
  - `7. Tank & Mileage Log` (`MileageTankCalc.tsx`): Gas purchase logger with self-input `$/gal`, gallons added, `1/2` and `1/4` tank-to-empty miles, measured MPG, tank range estimator, and work vs. personal split.
- **Direct Fuel Price Self-Input (`src/components/calculators/CalcControls.tsx`):** Replaced fuel `$/gal` sliders with direct numeric self-input fields across Survival, Corridor, Mileage, and Admin Overview.
- **Open Graph & Twitter/X Social Metadata (`index.html`):** Added Open Graph (`og:*`), Twitter Card (`summary_large_image`), `theme-color` (`#9d3e07`), and canonical link metadata pointing to `https://life.ettilapse.com/images/hero-snow-to-sun.jpg`.

### Removed
- **Unused Dependency (`package.json`):** Removed unused `lucide-react` dependency (all icons use Google Material Symbols Outlined).

### Documentation
- **Authoritative Docs & Agent Skill Alignment:** Added and verified `.agents/skills/winter-hijinks-docs/SKILL.md`, `CHANGELOG.md`, `docs/FEATURES.md`, and `docs/ARCHITECTURE.md`, and aligned `README.md` with `/storage/emulated/0/dev/allmaps/winter-hijinks`.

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
- **4 Synced Calculators (`src/pages/CalculatorsPage.tsx`):** Core Survival + Two Pups vs. Pump Impulse Firewall, Editable Daily Stacked Workday Builder, 2026 Split-Year IRS Mileage (`72.5¢` H1 / `76¢` H2) & Multi-State Tax Checker, and Lodging Arbitrage / TrustedHousesitters Breakeven.
- **Interactive Corridor Map (`src/components/CorridorMap.tsx`):** Leaflet map covering 9 corridor waypoints (Bucks County, PA → NC → GA → TX → Tucson → Phoenix/Scottsdale → Quartzsite/Yuma, plus FL and NV/CA spurs) with **Drive South** playback.
- **Snow-to-Sun Canvas (`src/components/SnowAtmosphere.tsx`):** Dynamic viewport snowfall tied to the active waypoint's `snowIntensity`.
- **35mm Photo Relic Journal (`src/components/PhotoRelicCard.tsx`, `src/components/CrewPersonalizerModal.tsx`):** 4 default editorial photo cards (`EXP 01 / 36`–`EXP 31 / 36`) with SVG relic marks, lightbox inspection, and client-side device photo uploads.
- **Work Directory, Playbook & Citations (`src/data/platforms.ts`, `src/data/checklist.ts`, `src/data/sources.ts`):** 15-platform non-courier matrix, 12-item persistent 14-day checklist, and 178 clickable research citations (`Cite.tsx`).
