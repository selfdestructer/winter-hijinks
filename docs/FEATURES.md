# Winter Hijinks — Features & Workflow Guide

This guide documents every route, calculator, interactive map control, Clerk admin workflow, OSRM route & POI planner, Page Images Manager, Photo Relic workflow, and compliance tool verified in `/storage/emulated/0/dev/allmaps/winter-hijinks`.

---

## 1. Global Shell, Clerk Login, Navigation & Atmosphere

### Persistent Application Chrome ([`src/components/AppShell.tsx`](../src/components/AppShell.tsx))
- **Sticky Glassmorphic Top Header:**
  - **Monogram & Route Context:** Displays the ochre `WH` monogram badge alongside the active route's `title` and `subtitle` from `ROUTE_META`.
  - **Interactive Weather Thaw Pill:** Displays `activeStop.weatherIcon`, `activeStop.winterTempF`°F, and `activeStop.stateCode` (styled in `frost-slate`/`frost-ink` when `snowIntensity > 0.25`, switching to `secondary-container` sage in warm hubs). Clicking it invokes `thawSouthStep()`, advancing `activeStopIndex` one stop south along the main corridor (`0 → 6`) before wrapping back to Bucks County, PA (`0`).
  - **Snowfall Pause/Resume Toggle:** Rendered on `sm+` viewports whenever `activeStop.snowIntensity > 0.05`, toggling `snowEnabled` in memory.
  - **For My Family Toggle:** Shown on desktop (`md+`) to switch directly between `/` and `/family`.
  - **Clerk Login / Admin Controls (`HeaderClerkAuth`):**
    - When `IS_CLERK_CONFIGURED` is `true` (`VITE_CLERK_PUBLISHABLE_KEY` set), signed-out visitors see a tactile **Login** pill navigating to `/admin`; signed-in users see Clerk's `<UserButton />` plus an **Admin** shortcut pill (across mobile and desktop viewports) when `isAdminUser(user)` is `true`.
    - When Clerk is unconfigured (e.g., local dev without Clerk env vars), renders a direct **Login** button navigating to `/admin`.
- **Responsive 10-Route Navigation:**
  - **Desktop (`md+`):** Persistent horizontal 10-route strip (`DESKTOP_NAV`: **Start**, **Calculators**, **Winter Hubs**, **Work**, **14-Day Plan**, **Taxes & Lines**, **Journal**, **For Family**, **Sources**, **Studio**) beneath the top bar, plus a dark `canyon-ink` footer displaying `crew.departureTown`, `crew.pupOneName`, and `crew.pupTwoName`.
  - **Mobile (`<md`):** Flush fixed bottom tab bar (`h-14` / `56px`, `bottom-0`) with four direct tabs (**Start**, **Calculators**, **Hubs**, **Work**) and a **More** button that toggles an animated Framer Motion bottom sheet (`bottom-[58px]`) with 6 route cards: **Road Journal** (`/journal`), **For My Family** (`/family`), **Hijinks Studio** (`/admin`), **14-Day Plan** (`/playbook`), **Taxes & Lines** (`/taxes-compliance`), and **Sources (178)** (`/sources`).

### Snow-to-Sun Canvas Atmosphere ([`src/components/SnowAtmosphere.tsx`](../src/components/SnowAtmosphere.tsx))
- Renders a fixed, pointer-events-none HTML5 `<canvas>` (`620px` max height, `z-30`) driven by `intensity = snowEnabled ? activeStop.snowIntensity : 0`.
- Generates `Math.round(72 * intensity)` frost-edged snowflakes blowing diagonally across a cool slate top mist gradient when northern stops are active:
  - **Bucks County, PA:** `snowIntensity: 1.0` (heavy winter squall)
  - **Blue Ridge / NC Corridor:** `snowIntensity: 0.42` (clearing frost)
  - **Atlanta & North Georgia:** `snowIntensity: 0.12` (light breeze)
  - **Texas, Arizona, Florida, NV/CA:** `snowIntensity: 0.0` (canvas unmounts when `intensity <= 0.02`)
- Automatically disables animation when the browser reports `prefers-reduced-motion: reduce`.

---

## 2. Route-by-Route Feature Breakdown (10 Routes)

### `/` — Home & Field Overview ([`src/pages/HomePage.tsx`](../src/pages/HomePage.tsx))
- **Snow-to-Sun Editorial Hero:**
  - Shows the active stop badge, `FIELD EDITION 2026–2027` stamp, and crew/MPG overview.
  - **Escape the Snow Meter:** Animated progress bar (`warmthPct = Math.round(Math.min(100, Math.max(8, ((activeStop.winterTempF - 24) / 50) * 100)))`) with three one-click jump buttons: `28°F Bucks Co. PA` (stop `0`), `64°F Texas (0% Tax)` (stop `3`), and `72°F Arizona Desert` (stop `6`).
  - **Primary CTAs:** Links to `/calculators`, `/winter-hubs`, `/family`, plus a **Thaw South → / Reset PA Snow** button (`thawSouthStep`).
  - **Dynamic 35mm Editorial Hero Card:** Renders `pageImages.homeHero` (default `/images/hero-snow-to-sun.jpg`, replaceable in 1 click via Studio → Media) with the crew banner and the active stop's italic `photoPromptNote`.
- **Published Calculator Spotlight ([`PublishedCalculatorSpotlight.tsx`](../src/components/PublishedCalculatorSpotlight.tsx)):** Displays the most recently saved & exported Admin calculator (`publishedBridge`), its headline KPI, 4 summary tiles, timestamp, and deep links to `/calculators?calc=<id>` and `/admin`.
- **2×2 Synced KPI Grid:**
  - Includes a live toggle button for `includePupsInCore` (`Incl. Rigatoni & Penne (+$150/mo)` vs. `Pure Solo Baseline ($0 Pup Add-on)`).
  - Displays four live metrics from `AppContext`: **Core Survival Floor**, **Workdays to Break Even**, **`{budget.mpg} MPG Pump Cost`** (vs. `$0.76/mi` H2 2026 IRS write-off), and **Open Days / Month**.
- **Why Shelf-Photo Apps Alone Fail vs. Four-Tier Income Stack:** Contrasts standalone retail photo apps (`$50–$200/mo` cap, citing `[1]`, `[2]`, `[18]`, `[21]`) against the 4-tier architecture (`01` Anchor Day Shifts & Local Gigs, `02` Field Inspections & Mystery Audits, `03` Zero-Mile Remote AI & UX Sprints, `04` Lodging Arbitrage & Impulse Firewall).
- **Two Key Field Rules:** **Rule 1 (Pump Impulse Firewall)** surfacing live 12-week savings (`metrics.twelveWkImpulseSaved`) and **Rule 2 (Split Mileage Accounting)** separating personal inter-city transit miles (IRS Pub. 463) from Schedule C deductible local business miles (`72.5¢` H1 / `76¢` H2 2026).
- **35mm Field Contact Sheet & Lightbox:** Renders all active gallery `photos` via [`PhotoRelicCard`](../src/components/PhotoRelicCard.tsx) with a full-screen Framer Motion lightbox modal.

---

### `/calculators` & `/admin` Bridge — 7 Synced Interactive Calculators ([`CalculatorSuite.tsx`](../src/components/CalculatorSuite.tsx), [`calculatorEngine.ts`](../src/utils/calculatorEngine.ts))

Both `/calculators` (visitor mode, honoring `?calc=<id>` or defaulting to `publishedBridge.activeCalculator`) and `/admin` → **Calculators Bridge** (admin mode) render the shared `CalculatorSuite`. When the admin clicks **Save for Visitors**, **Save & Export to Sheets**, or exports active calculator rows from Studio's **Sheets & Live** tab, `saveAndPublishCalculatorBridge()` locks the **most recently active calculator** and newest values across all 7 tools into `publishedBridge` (`wh_published_calc_bridge_v1` / `public/content/site-content.json`) and pins a public snapshot. Visitors can also click **Load Admin Saved** anytime to restore the published baseline.

1. **Core Survival + Two Pups vs. Pump Impulse Firewall (`survival`, [`SurvivalFirewallCalc.tsx`](../src/components/calculators/SurvivalFirewallCalc.tsx)):**
   - 4 road lodging presets (`Car/Camp $0`, `House-Sit $150`, `BLM LTVA $30/m`, `Motel $1,150`), direct numeric `$/gal` self-input (`NumberInputField`), separated `weeklyFirewallSpend` vs. `weeklyImpulseLeak` (`twelveWkImpulseSaved = weeklyImpulseLeak * 12`), live 12-week cash trajectory bars (`weeklyTrajectory`), normalized 5-segment allocation bar, Recharts donut, and 4-scenario comparator.
2. **Editable Daily Stacked Workday Builder (`daily`, [`DailyStackCalc.tsx`](../src/components/calculators/DailyStackCalc.tsx)):**
   - Editable Dawn, Anchor, Return Leg, and Zero-Mile Dusk blocks with Direct Fuel vs. `$0.38/mi` Full Benchmark toggle, guarded `dailyHourlyNet`, and `canBreakEven = dailyNetDirect > 0`.
3. **2026 Split-Year IRS Mileage, Federal Set-Aside & Multi-State Checker (`tax`, [`TaxStatesCalc.tsx`](../src/components/calculators/TaxStatesCalc.tsx)):**
   - Computes `totalMileageDeduction = h1Miles * 0.725 + h2Miles * 0.76`, `netScheduleC`, Schedule SE (`15.3%` when `netScheduleC * 0.9235 >= 400`), half-SE deduction, 20% QBI deduction, estimated federal income tax, and quarterly `1040-ES`, plus a multi-state nonresident filing checker with **Sync Trip Ledger** and **Pull Tank Work Mi** actions.
4. **Lodging Arbitrage & TrustedHousesitters Breakeven (`lodging`, [`LodgingCalc.tsx`](../src/components/calculators/LodgingCalc.tsx)):**
   - Compares TrustedHousesitters `$12/sit` booking fees against Premium breakevens (vs. Standard `8 → 6` sits with 30% discount; vs. Basic `11 → 8` sits) and runs an interactive N-day (`14–180` days) comparator with 1-click **Use $X/mo** budget sync.
5. **Corridor Route Fuel, Backhaul & Cash Runway (`corridor`, [`CorridorRunwayCalc.tsx`](../src/components/calculators/CorridorRunwayCalc.tsx)):**
   - Computes segment-weighted AAA gas cost across `CORRIDOR_STOPS` (origin → destination, optional round-trip and detour %), backhaul offset, zero-income savings runway weeks, ending cash reserve, and a 6-hub gas/tax arbitrage comparison.
6. **Monthly Non-Courier Platform Mix & Yield (`gigmix`, [`GigMixCalc.tsx`](../src/components/calculators/GigMixCalc.tsx)):**
   - Models monthly Anchor Day Shifts, Zero-Mile Remote AI/UX, Field Inspections/Mystery Audits, and Skilled Local tasks minus payout fees and fuel to output true net `$/hr`, survival floor coverage `%`, and 1-click **Sync to Budget Engine**.
7. **Fuel Purchase, Tank Range & Work/Personal Mileage (`mileage`, [`MileageTankCalc.tsx`](../src/components/calculators/MileageTankCalc.tsx)):**
   - Logs fill-ups (date, station/city, state, self-input `$/gal`, gallons added, tank gauge before/after), checkpoint miles (`1/2` tank, `1/4` tank, total miles driven), and `Work` / `Mixed` / `Personal` split; estimates remaining range from the current tank gauge (`Full`–`Empty`) and syncs measured MPG, weighted average `$/gal`, and work miles into `budget` and `taxCalc`.

---

### `/winter-hubs` — Interactive Corridor Map & Winter Hubs ([`src/pages/WinterHubsPage.tsx`](../src/pages/WinterHubsPage.tsx), [`src/components/CorridorMap.tsx`](../src/components/CorridorMap.tsx))

- **Interactive Leaflet Map (`CorridorMap.tsx`):**
  - OpenStreetMap tiles with a warm sepia/parchment CSS filter (`sepia(18%) saturate(90%) contrast(98%) brightness(101%)`).
  - Plots 9 waypoints (`CORRIDOR_STOPS`) with custom tactile `L.divIcon` pill markers (active stop shows `🐾` in ochre `#9d3e07`; inactive `0% Wage Tax` stops render in sage `#3a684d`; others render in `canyon-ink` `#161412`), hover tooltips, three dashed corridor polylines (PA→Quartzsite spine, Atlanta→FL spur, Quartzsite→NV/CA spur), and a dynamic solid ochre traveled-progress polyline.
  - **Controls:** **Drive South / Pause Drive** (`0 → 6` every `2,400 ms` via `map.flyTo` at zoom `6`), **Full US** (`fitBounds`), **Floating Weather & Dog Comfort HUD**, and **Horizontal Stop Scrubber Strip**.

| # | Waypoint | Role | Miles | Temp | Snow | Gas (Nov '26) | Tax Tier | Work / Pup |
| :-: | :--- | :--- | :---: | :---: | :---: | :---: | :--- | :---: |
| `01` | Bucks County, PA | Departure | `0` | `28°F` | `1.0` | `$3.59` | 1-Day Trigger | `7 / 6` |
| `02` | Blue Ridge / NC Corridor | Transit Stop | `515` | `44°F` | `0.42` | `$3.05` | 1-Day Trigger | `6 / 9` |
| `03` | Atlanta & North Georgia | Transit Stop | `750` | `53°F` | `0.12` | `$3.25` | Buffer State | `8 / 8` |
| `04` | Houston & Central/Gulf TX | Primary Winter Hub | `1,545` | `64°F` | `0.0` | `$3.20` | 0% Wage Tax | `9 / 8` |
| `05` | Tucson, Arizona | Primary Winter Hub | `2,470` | `67°F` | `0.0` | `$3.49` | 1-Day Trigger | `10 / 9` |
| `06` | Phoenix & Scottsdale, AZ | Primary Winter Hub | `2,585` | `70°F` | `0.0` | `$3.55` | 1-Day Trigger | `10 / 8` |
| `07` | Quartzsite & Yuma, AZ | Desert Basecamp | `2,715` | `72°F` | `0.0` | `$3.62` | 1-Day Trigger | `5 / 10` |
| `08` | Florida & Warm Belt (Alt Route) | Warm Belt Option | `1,210` | `74°F` | `0.0` | `$3.22` | 0% Wage Tax | `8 / 8` |
| `09` | Nevada & California (Caution) | High-Fuel Caution | `2,860` | `61°F` | `0.0` | `$5.15` | 0% Wage Tax* | `7 / 7` |

*\*Stop `09` carries `taxTier: '0% Wage Tax'` for NV while `taxRuleDetail` notes CA's 1-day filing rule, `$5.51/gal` gas, and AB5 limits.*

- **Active Waypoint Field Dossier, Sortable Hub Comparator, Jan–Feb 2027 Mega-Event Calendar (`MEGA_EVENTS_2027`), and Regional Corridor Pump Spread Chart (`AAA_GAS_NOV_2026`)** paired with the dynamic `pageImages.winterHubsBanner` card (default `/images/desert-corridor-sunset.jpg`).

---

### `/work` — Non-Courier Work Arsenal ([`src/pages/WorkPage.tsx`](../src/pages/WorkPage.tsx))
- **2026 Gross Hourly Earning Ceilings Chart:** Horizontal Recharts `BarChart` of `PAY_BANDS_2026` across 6 tiers (`$13–$16/hr` Retail Photo Audits up to `$30–$65/hr` Skilled Local Tasks).
- **Multi-Facet Filter Bar & 15-Platform Directory (`PLATFORM_MATRIX`):** Filters by category, free-text query, Roaming Friction (`Very Low`, `Low`, `Medium`), and **Zero-MVR Only**, displaying 2026 pay, payout speed, MVR status, road rules, and `pupFriendlyNote` for all 15 platforms.
- **What to Skip in Late 2026 (`SKIP_IN_2026`):** Warnings against NATIX Drive&, Hivemapper / Bee Maps, Premise, and Checkr / MVR-gated courier & rideshare apps.

---

### `/playbook` — Daily OS & 14-Day Launch Plan ([`src/pages/PlaybookPage.tsx`](../src/pages/PlaybookPage.tsx))
- **Four-Horizon Advance Planning Cadence (`FOUR_HORIZONS`):** `4–6 Weeks Out` Onboarding Sprint, `2–3 Weeks Out` Base & Anchor Lock, `72 Hours Out` Corridor & Backhaul Sweep, and `8:00 PM Nightly` 15-Minute Route Lock.
- **Anchor-First, Corridor-Stack Workday Blueprint & Ops/Safety/Two-Pups Kit:** Proportional timeline (`07:30`–`20:30 $0-Mi`), mobile connectivity & routing stack (SoloRoute, MyWay, Spoke, RoadWarrior Pro, Stride, Hurdlr, Starlink Mini `$149` promo), 4-step Craigslist safety protocol, and Two-Pups winter kit.
- **Persistent 14-Day Pre-Departure Launch Checklist (`LAUNCH_CHECKLIST_PHASES`):** 12 items (`c1`–`c12`) across 4 phases persisted to `tr_checklist_v2` in `localStorage` (`c4` and `c9` checked by default).

---

### `/taxes-compliance` — Taxes, State Lines & Coverage ([`src/pages/TaxesCompliancePage.tsx`](../src/pages/TaxesCompliancePage.tsx))
- **IRS Pub. 463 Itinerant-Worker Rule & Schedule C Deductions**, **2026 Mid-Year Split Mileage (`72.5¢` H1 / `76.0¢` H2) & 1099-NEC (`$2,000`) / 1099-K / Schedule SE (`$400`) Thresholds**, **Multi-State Nonresident Filing Map (`STATE_TAX_RULES`)**, and **Personal Auto Insurance + PA 10-Year MVR / Clean Slate / Philadelphia FCRSS / Checkr Candidate Portal Reference** with clickable [`Cite`](../src/components/Cite.tsx) links.

---

### `/journal` — Road Journal & 35mm Contact Sheet ([`src/pages/JournalPage.tsx`](../src/pages/JournalPage.tsx), [`src/components/RichPostBody.tsx`](../src/components/RichPostBody.tsx))
- **Dual-View Reader (`Stories` vs. `Full Gallery`):** Synced with URL search params (`?post=<slug>` and `?view=gallery`).
- **Calculator & Snapshot Headers:** Renders `<PublishedCalculatorSpotlight compact />` and (when pinned in Studio) `<PinnedSnapshotBanner snapshot={pinnedSnapshot} />`.
- **Rich Editorial Reader (`RichPostBody.tsx`):** Filters published posts by tag and search query, rendering Markdown headings, pull-quotes, lists, inline code/emphasis, clickable lightbox figures (`![caption](url)`), multi-frame 35mm contact strips (`[gallery:id1,id2,...]`), live or latest calculator cards (`[calc:latest]`, `[calc:survival]`, etc.), and pinned snapshot cards (`[snapshot:<id>]`).
- **Default Lead Dispatch (`DEFAULT_SITE_CONTENT.posts[0]`):** *"Fish Heads to Surface for Some Air & a Little Sun"* (`Asbury Park, NJ → Bucks County, PA Launch`, cover `/images/asbury-park-winter-2025.jpg`, embedding `[calc:survival]` and `[gallery:roll-00,roll-02,roll-03]`).

---

### `/family` — For My Family ([`src/pages/FamilyPage.tsx`](../src/pages/FamilyPage.tsx))
- **Reassuring Plain-English Brief:** Personalized with `crew.pupOneName`, `crew.pupTwoName`, `crew.departureTown`, and `crew.targetDepartureNote`, paired with the dynamic `pageImages.familyHero` frame (default `/images/pups-copilots.jpg`).
- **One-Click Copy Summary (`handleCopyBrief`):** Copies a 6-line live-math summary to the clipboard with `<textarea>` fallback.
- **Live Financial Proof Strip & Calculator Spotlight:** Renders `<PublishedCalculatorSpotlight compact />` plus 4 zero-jargon cards (Monthly Essentials + Pups, Workdays to Cover Bills, Target Monthly Savings Cushion, and `0 Courier Apps`).
- **Pup Care Standards, 7-Stop Checkpoint Schedule, Pinned Snapshot & Family Dispatches:** Surfaces `<PinnedSnapshotBanner />`, up to 4 published posts marked `showOnFamily: true` (linking to `/journal?post=<slug>`), and the 4 latest Photo Relic frames (linking to `/journal?view=gallery`).

---

### `/sources` — Verified Citations Directory ([`src/pages/SourcesPage.tsx`](../src/pages/SourcesPage.tsx), [`src/components/Cite.tsx`](../src/components/Cite.tsx))
- **178 Indexed Research Citations (`ALL_SOURCES`):** Auto-classified into `Platforms & Pay`, `Lodging & Events`, `Taxes & Mileage`, `Insurance & Screening`, and `Tools & Fuel`, with keyword/number search (`139` or `[139]`), compact 36-item default view, and automatic hash expansion + smooth center scroll when arriving via `/sources#src-N`.

---

### `/admin/*` — Clerk-Protected Hijinks Studio CMS ([`src/pages/AdminStudioPage.tsx`](../src/pages/AdminStudioPage.tsx), [`src/components/AdminClerkGate.tsx`](../src/components/AdminClerkGate.tsx))

> **Full Operator & Technical Reference:** See **[`docs/ADMIN_STUDIO.md`](ADMIN_STUDIO.md)** for complete Clerk configuration, tab-by-tab workflows, shortcode syntax, spreadsheet column schemas, GitHub PAT publishing, and troubleshooting.

Protected by `AdminClerkGate` when `VITE_CLERK_PUBLISHABLE_KEY` is configured (authorizing users with `publicMetadata.role === 'admin'` or an email in `VITE_ADMIN_EMAILS`, default `nick@ettilapse.com`). Features a collapsible desktop sidebar (`lg+`) and mobile horizontal pill strip across **6 Studio tabs**:

1. **Overview & Snapshot Lab (`overview`):**
   - 4 live KPI cards (Core + Pups floor, Break-Even pace, Logged Biz Miles & `$0.76/mi` IRS write-off, Live Dispatches & Frames).
   - Quick-tweak survival sliders + direct `$/gal` self-input, snapshot capture & public pinning (`/journal` & `/family`), and the **1-Minute Road & Work Logger** appending `TripLogEntry` rows with live net cash and IRS deduction preview.
2. **Calculators Bridge (`calculators`):**
   - Full 7-tool `CalculatorSuite` (`mode="admin"`) with live `UNSAVED CHANGES` / `SAVED FOR VISITORS` status pill, optional snapshot label, Google Apps Script Web App URL input, **Save for Visitors**, and **Save & Export to Sheets**.
3. **Route & POI Map Planner (`routes`, [`AdminRoutePlanner.tsx`](../src/components/AdminRoutePlanner.tsx)):**
   - Interactive Leaflet route workbench initialized from the 9 default corridor stops (`wh_admin_route_stops_v1`) plus custom POIs (`wh_admin_route_pois_v1`).
   - **Live OSRM Driving Routing:** Queries `router.project-osrm.org` for road polyline geometry and per-leg miles, drive hours, and fuel cost (using live `budget.mpg` and `budget.gasPrice`), falling back automatically to `1.18×` Haversine road estimates at `58 mph` if offline.
   - **Nominatim Search & Overpass POI Scouting:** Searches towns/parks/addresses across US/CA/MX via OpenStreetMap Nominatim, and includes a 1-click **Scout Dog Parks & Vets** button on every stop that queries the Overpass API for dog parks (`12 km`), veterinary clinics (`12 km`), and campsites (`15 km`).
   - **Interactive Map Click Modes, Street View & CSV Export:** Supports `Inspect`, `+ Click Map: Stop`, and `+ Click Map: POI` (`dog-park`, `vet`, `camp`, `fuel`, `wifi`, `scenic`), stop up/down reordering, 360° Google Street View deep links on every stop and POI, and **Export Route CSV** (`winter-hijinks-route-plan-YYYY-MM-DD.csv`).
4. **Story & Blog Composer (`composer`):**
   - Draft/published post manager (`Show on /family` toggle, headline/slug auto-sync, corridor stop selector, compressed cover upload), rich formatting & embed toolbar (`H2`, `H3`, Bold, Italic, Quote, List, Divider, `+ Inline Image`, `+ Photo Strip`, `+ Embed Calculator Card`), and `split` / `write` / `preview` panes powered by `RichPostBody`.
5. **Media & Gallery Manager (`media`, [`PageImagesManager.tsx`](../src/components/PageImagesManager.tsx)):**
   - **Site Page Images (Easy 1-Click Replace):** Top-of-tab manager for swapping the 3 primary page hero/banner slots (`homeHero` on `/`, `familyHero` on `/family`, `winterHubsBanner` on `/winter-hubs`) via compressed device upload (`1400px`, JPEG `0.82`), Studio Gallery dropdown selection, or pasted URL, with 1-click default reset (`wh_page_images_v1`).
   - **Dual-Target 35mm Media Library:** HTML5 `<canvas>` photo uploader/resizer (`1280px`, JPEG `0.82` via `compressImageFile`), external URL importer, `In Site Gallery` vs. `Blog Inline Only` visibility toggle, `Copy ![tag]`, and `Insert in Draft`.
6. **Sheets, Ledger & Publish (`export`):**
   - Filterable **Trip & Business Ledger** table with column totals.
   - **Auto-Publishing Google Sheets Pipeline:** 1-click TSV clipboard copy and CSV file downloads for **Active Calculator Bridge**, **Tank Mileage Log**, **Calculator Snapshots**, and **Trip Ledger** (exporting or Webhook-syncing the Active Calculator Bridge automatically calls `saveAndPublishCalculatorBridge` so public pages stay in lockstep with exported sheets), plus expandable Google Apps Script `doPost(e)` setup code.
   - **GitHub-as-CMS Live Publisher:** Commits `public/content/site-content.json` directly to `selfdestructer/winter-hijinks` via the GitHub Contents API using a browser-only Personal Access Token (never hardcoded; optionally remembered locally in `wh_gh_pat_remember_v1`), alongside a 1-click `site-content.json` backup download.

---

## 3. 35mm Photo Relic Roll & Open Graph Identity

### Default 5-Frame 35mm Photo Relic Roll (`DEFAULT_PHOTO_JOURNAL` in [`src/data/corridorStops.ts`](../src/data/corridorStops.ts))
[`PhotoRelicCard`](../src/components/PhotoRelicCard.tsx) pairs an unaltered `4:3` photograph above with a `.film-grain` paper plate below featuring `frameNumber`, `dateTag`, `coords`, Fraunces title, field caption, location, and one of four inline SVG `RelicMark` glyphs (`horizon`, `pawtrail`, `camp`, `canyon`):
1. `EXP 00 / 36` (`roll-00`) — *Fish Heads to Surface for Some Air & a Little Sun* (`Asbury Park, NJ · Atlantic Jetty`, `/images/asbury-park-winter-2025.jpg`, `horizon`) — also powers the site-wide Open Graph & Twitter/X social card preview in `index.html`.
2. `EXP 01 / 36` (`roll-01`) — *Outrunning the Bucks County Squall* (`/images/hero-snow-to-sun.jpg`, `horizon`)
3. `EXP 08 / 36` (`roll-02`) — *The Co-Pilots at Golden Hour* (`/images/pups-copilots.jpg`, `pawtrail`)
4. `EXP 19 / 36` (`roll-03`) — *Morning Dispatch & DIY Coffee* (`/images/camp-coffee-journal.jpg`, `camp`)
5. `EXP 31 / 36` (`roll-04`) — *Sonoran Dusk Toward Quartzsite* (`/images/desert-corridor-sunset.jpg`, `canyon`)
