# Winter Hijinks — Features & Workflow Guide

This guide documents every route, calculator, interactive map control, atmospheric canvas effect, Photo Relic workflow, and compliance tool verified in `/storage/emulated/0/dev/allmaps/winter-hijinks`.

---

## 1. Global Shell, Navigation & Atmosphere

### Persistent Application Chrome ([`src/components/AppShell.tsx`](../src/components/AppShell.tsx))
- **Sticky Glassmorphic Top Header:**
  - **Monogram & Route Context:** Displays the ochre `WH` monogram badge alongside the active route's `title` and `subtitle` from `ROUTE_META`.
  - **Interactive Weather Thaw Pill:** Displays `activeStop.weatherIcon`, `activeStop.winterTempF`°F, and `activeStop.stateCode` (styled in `frost-slate`/`frost-ink` when `snowIntensity > 0.25`, switching to `secondary-container` sage in warm hubs). Clicking it invokes `thawSouthStep()`, advancing `activeStopIndex` one stop south along the main corridor (`0 → 6`) before wrapping back to Bucks County, PA (`0`).
  - **Snowfall Pause/Resume Toggle:** Rendered on `sm+` viewports whenever `activeStop.snowIntensity > 0.05`, toggling `snowEnabled` in memory.
  - **For My Family Toggle:** Shown on desktop (`md+`) to switch directly between `/` and `/family`.
  - **Crew & Pups Personalizer Button (`pets` icon):** Opens [`CrewPersonalizerModal`](../src/components/CrewPersonalizerModal.tsx) from any route.
- **Responsive Navigation:**
  - **Desktop (`md+`):** Persistent horizontal 8-route strip (`DESKTOP_NAV`) beneath the top bar, plus a dark `canyon-ink` footer displaying `crew.departureTown`, `crew.pupOneName`, and `crew.pupTwoName`.
  - **Mobile (`<md`):** Flush fixed bottom tab bar (`h-[72px]`, `pb-safe`) with four direct tabs (**Start**, **Calculators**, **Hubs**, **Work**) and a **More** button that toggles an animated Framer Motion bottom sheet (`bottom-[74px]`) linking to **For My Family** (`/family`), **14-Day Plan** (`/playbook`), **Taxes & Lines** (`/taxes-compliance`), **Sources (178)** (`/sources`), and **Edit Pups & Photos**.

### Snow-to-Sun Canvas Atmosphere ([`src/components/SnowAtmosphere.tsx`](../src/components/SnowAtmosphere.tsx))
- Renders a fixed, pointer-events-none HTML5 `<canvas>` (`620px` max height, `z-30`) driven by `intensity = snowEnabled ? activeStop.snowIntensity : 0`.
- Generates `Math.round(72 * intensity)` frost-edged snowflakes blowing diagonally across a cool slate top mist gradient when northern stops are active:
  - **Bucks County, PA:** `snowIntensity: 1.0` (heavy winter squall)
  - **Blue Ridge / NC Corridor:** `snowIntensity: 0.42` (clearing frost)
  - **Atlanta & North Georgia:** `snowIntensity: 0.12` (light breeze)
  - **Texas, Arizona, Florida, NV/CA:** `snowIntensity: 0.0` (canvas unmounts when `intensity <= 0.02`)
- Automatically disables animation when the browser reports `prefers-reduced-motion: reduce`.

---

## 2. Route-by-Route Feature Breakdown

### `/` — Home & Field Overview ([`src/pages/HomePage.tsx`](../src/pages/HomePage.tsx))
- **Snow-to-Sun Editorial Hero:**
  - Shows the active stop badge, `FIELD EDITION 2026–2027` stamp, and crew/MPG overview.
  - **Escape the Snow Meter:** Animated progress bar (`warmthPct = Math.round(Math.min(100, Math.max(8, ((activeStop.winterTempF - 24) / 50) * 100)))`) with three one-click jump buttons: `28°F Bucks Co. PA` (stop `0`), `64°F Texas (0% Tax)` (stop `3`), and `72°F Arizona Desert` (stop `6`).
  - **Primary CTAs:** Links to `/calculators`, `/winter-hubs`, `/family`, plus a **Thaw South → / Reset PA Snow** button (`thawSouthStep`).
  - **35mm Editorial Hero Card:** Renders `/images/hero-snow-to-sun.jpg` with the crew banner and the active stop's italic `photoPromptNote`.
- **2×2 Synced KPI Grid:**
  - Includes a live toggle button for `includePupsInCore` (`Incl. Rigatoni & Penne (+$150/mo)` vs. `Pure Solo Baseline ($0 Pup Add-on)`).
  - Displays four live metrics from `AppContext`:
    1. **Core Survival Floor:** `metrics.totalCoreSurvival` /mo (with solo + pup split when enabled).
    2. **Workdays to Break Even:** `metrics.workdaysToBreakEven` days/mo at `~metrics.dailyNetDirect` net per stacked day.
    3. **`{budget.mpg} MPG Pump Cost`:** `metrics.fuelPerMile` /mi compared against the `$0.76/mi` H2 2026 IRS write-off.
    4. **Open Days / Month:** `metrics.freeDaysPerMonth+ Days` remaining after covering survival costs.
- **Why Shelf-Photo Apps Alone Fail vs. Four-Tier Income Stack:**
  - Contrasts standalone retail photo apps (`$50–$200/mo` cap, citing `[1]`, `[2]`, `[18]`, `[21]`) against the 4-tier architecture: `01` Anchor Day Shifts & Local Gigs (`57–62%` floor), `02` Field Inspections & Mystery Audits, `03` Zero-Mile Remote AI & UX Sprints (`$0.00` fuel), and `04` Lodging Arbitrage & Impulse Firewall (`70–87%` cost cut).
- **Two Key Field Rules:**
  - **Rule 1 (Pump Impulse Firewall):** Tracks convenience-store snacks separately from core survival and surfaces live 12-week savings (`metrics.twelveWkImpulseSaved`).
  - **Rule 2 (Split Mileage Accounting):** Separates personal inter-city transit miles (IRS Pub. 463) from Schedule C deductible local business miles (`72.5¢` H1 / `76¢` H2 2026).
- **35mm Field Contact Sheet & Lightbox:** Renders all `photos` via [`PhotoRelicCard`](../src/components/PhotoRelicCard.tsx); clicking any frame opens a Framer Motion lightbox modal showing full-size imagery, frame number, date tag, coordinates, caption, and location.

---

### `/calculators` & `/admin` Bridge — 7 Synced Interactive Calculators ([`CalculatorSuite.tsx`](../src/components/CalculatorSuite.tsx), [`calculatorEngine.ts`](../src/utils/calculatorEngine.ts))

Both `/calculators` (visitor mode) and `/admin` → **Calculators Bridge** (admin mode) render the shared `CalculatorSuite`. When the admin clicks **Save for Visitors** or **Save & Export to Sheets**, `saveAndPublishCalculatorBridge()` locks the **most recently used calculator** and newest values across all 7 tools into `publishedBridge` (`wh_published_calc_bridge_v1` / `public/content/site-content.json`), spotlighted on `/`, `/family`, `/journal`, and `/calculators`.

#### Calculator 1: Core Survival + Two Pups vs. Pump Impulse Firewall (`survival` tab, [`SurvivalFirewallCalc.tsx`](../src/components/calculators/SurvivalFirewallCalc.tsx))
- **4 Road Lodging Presets:** `Car/Camp ($0)`, `House-Sit ($150)`, `BLM LTVA ($30/m)`, `Motel ($1,150)`.
- **Direct Fuel Self-Input:** `gasPrice` (`$/gal`) uses a direct numeric self-input field (`NumberInputField`) instead of a range slider.
- **Fixed Pump Impulse Firewall & Core Formulas (`computeCoreMetrics`):**
  - `fuelPerMile = gasPrice / Math.max(10, mpg)`
  - `monthlyFuel = (transitMiles + localMiles) * fuelPerMile`
  - `totalCoreSurvival = soloCoreSurvival + (includePupsInCore ? pupMonthlyTotal : 0)`
  - `weeklyFirewallSpend = fuelStopsPerWeek * Math.min(unplannedSpendPerStop, firewallCapPerStop)` (actual budgeted spend)
  - `weeklyImpulseLeak = fuelStopsPerWeek * Math.max(0, unplannedSpendPerStop - firewallCapPerStop)` (excess spend *saved* by enforcing the firewall; `twelveWkImpulseSaved = weeklyImpulseLeak * 12`)
  - `totalFunAndImpulse = weeklyFirewallSpend * 4.33 + sightseeingFun + souvenirs`
  - `freedomMargin = income - totalCoreSurvival`; `netAfterPersonal = freedomMargin - totalFunAndImpulse`
  - **Dynamic Charts:** 12-week cumulative trajectory (`weeklyTrajectory`) and normalized 5-segment dollar allocation bar.

#### Calculator 2: Editable Daily Stacked Workday Builder (`daily` tab, [`DailyStackCalc.tsx`](../src/components/calculators/DailyStackCalc.tsx))
- Interactive Dawn, Anchor, Return Leg, and Zero-Mile Dusk blocks with Direct Fuel vs. `$0.38/mi` Full Benchmark toggle.
- Computes `dailyHourlyNet = dailyHours > 0 ? dailyNetDirect / dailyHours : 0` and sets `canBreakEven = dailyNetDirect > 0` (reporting `freeDaysPerMonth = 0` when net daily cash is non-positive).

#### Calculator 3: 2026 Split-Year IRS Mileage, Federal Set-Aside & Multi-State Checker (`tax` tab, [`TaxStatesCalc.tsx`](../src/components/calculators/TaxStatesCalc.tsx))
- Computes `totalMileageDeduction = h1Miles * 0.725 + h2Miles * 0.76`, `netScheduleC`, Schedule SE (`15.3%` when `netScheduleC * 0.9235 >= 400`), half-SE deduction, 20% QBI deduction, estimated federal income tax, and quarterly `1040-ES`.
- **Fixed Multi-State Checker (`getStateVerdict`):** Evaluates Georgia's 5% threshold against `Math.max(gross1099Annual, totalStateGross)`, triggers 1-day states on `days > 0 || gross > 0`, and includes 1-click **Sync Trip Ledger** and **Pull Tank Work Mi** buttons.

#### Calculator 4: Lodging Arbitrage & TrustedHousesitters Breakeven (`lodging` tab, [`LodgingCalc.tsx`](../src/components/calculators/LodgingCalc.tsx))
- Clarifies TrustedHousesitters Premium breakeven vs. **Standard** (`8` sits full price → `6` sits with 30% discount) and vs. **Basic** (`11` sits → `8` sits with 30% discount).
- Interactive N-day (`14–180` days) comparator with custom motel nightly rate, discount %, RV monthly rate, and 1-click **Use $X/mo** to apply to `budget.lodging`.

#### Calculator 5: Corridor Route Fuel, Backhaul & Cash Runway (`corridor` tab, [`CorridorRunwayCalc.tsx`](../src/components/calculators/CorridorRunwayCalc.tsx))
- Computes segment-weighted AAA gas cost across `CORRIDOR_STOPS` (origin → destination, optional round-trip and detour %), backhaul offset, zero-income savings runway weeks, ending cash reserve, and a 6-hub gas/tax arbitrage comparison.

#### Calculator 6: Monthly Non-Courier Platform Mix & Yield (`gigmix` tab, [`GigMixCalc.tsx`](../src/components/calculators/GigMixCalc.tsx))
- Models monthly Anchor Day Shifts, Zero-Mile Remote AI/UX, Field Inspections/Mystery Audits, and Skilled Local tasks minus payout fees and fuel to output true net `$/hr`, survival floor coverage `%`, and 1-click **Sync to Budget Engine**.

#### Calculator 7: Fuel Purchase, Tank Range & Work/Personal Mileage (`mileage` tab, [`MileageTankCalc.tsx`](../src/components/calculators/MileageTankCalc.tsx))
- Records gas purchases (date, station/city, state, self-input `$/gal`, gallons added, tank gauge before/after), tank checkpoint miles (`1/2` tank, `1/4` tank, total miles to empty/refill), and `Work` / `Mixed` / `Personal` mileage split.
- Estimates remaining range at the active gauge level (`Full`–`Empty`) and syncs measured MPG, weighted average `$/gal`, and work miles directly into `budget` and `taxCalc`.

---

### `/winter-hubs` — Interactive Corridor Map & Winter Hubs ([`src/pages/WinterHubsPage.tsx`](../src/pages/WinterHubsPage.tsx), [`src/components/CorridorMap.tsx`](../src/components/CorridorMap.tsx))

- **Interactive Leaflet Map (`CorridorMap.tsx`):**
  - Uses OpenStreetMap tiles styled with a warm sepia/parchment CSS filter (`sepia(18%) saturate(90%) contrast(98%) brightness(101%)`).
  - Plots 9 waypoints (`CORRIDOR_STOPS`) with custom tactile `L.divIcon` pill markers (active stop shows `🐾` in ochre `#9d3e07`; inactive `0% Wage Tax` stops render in sage `#3a684d`; others render in `canyon-ink` `#161412`), hover tooltips, and three dashed corridor lines (main PA→Quartzsite spine, green Atlanta→FL spur, rust Quartzsite→NV/CA spur) overlaid by a dynamic solid ochre traveled-progress polyline.
  - **Controls:** **Drive South / Pause Drive** (steps stops `0 → 6` every `2,400 ms` via `map.flyTo` at zoom `6`), **Full US** (`fitBounds` with `[36, 36]` padding), **Floating Weather & Dog Comfort HUD** (temp, tax tier badge, weather label, gas price, pup score), and **Horizontal Stop Scrubber Strip**.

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

- **Active Waypoint Field Dossier:** 3-panel dossier synced to `activeStop` detailing Tax & Fuel Reality + Lodging, Two-Pups Notes + 35mm Shot Cue, and Key Events + Family Ping.
- **Sortable & Filterable Destination Comparator:** Filters by tax tier (`All`, `0% Wage Tax`, `Buffer State`, `1-Day Trigger`) and sorts by `Route Order`, `Lowest Gas Price`, `Warmest Winter High`, `Highest Work Demand`, or `Best Pup Comfort`. Clicking any card selects that stop on the map.
- **Jan–Feb 2027 Mega-Event Calendar (`MEGA_EVENTS_2027`):** Lists all 7 major winter demand waves — RodeoHouston (Jan 7 & 14), Tucson Gem, Mineral & Fossil Showcase (Jan 13–Feb 15), Barrett-Jackson Scottsdale (Jan 23–31), WM Phoenix Open & Birds Nest Concerts (Feb 8–14), Scottsdale Arabian Horse Show (Feb 11–21), 2027 NBA All-Star Game in Phoenix (Feb 21), and Cactus League Spring Training (opens Feb 19, with MLB CBA verification note post-Dec 1, 2026).
- **Regional Corridor Pump Spread Chart:** Recharts `BarChart` of `AAA_GAS_NOV_2026` (`NC $3.05`, `TX $3.20`, `GA $3.25`, `US $3.58`, `NV $4.80`, `CA $5.51`) alongside a Tucson→Quartzsite desert card (`/images/desert-corridor-sunset.jpg`).

---

### `/work` — Non-Courier Work Arsenal ([`src/pages/WorkPage.tsx`](../src/pages/WorkPage.tsx))
- **2026 Gross Hourly Earning Ceilings Chart:** Horizontal Recharts `BarChart` of `PAY_BANDS_2026` across 6 tiers: Retail Photo Audits (`$13–$16/hr`), Mystery & Compliance (`$15–$24/hr`), Anchor Shifts & Local (`$16–$28/hr`), Field Inspections (`$20–$50/hr`), Zero-Mile Remote AI/UX (`$18–$55/hr`), and Skilled Local Tasks (`$30–$65/hr`).
- **Multi-Facet Filter Bar:**
  - Category pills (`All`, `Zero-Mile Remote`, `Anchor Shift`, `Direct Local`, `Skilled Local`, `Field Inspection`, `Retail Audits`, `Mystery & Compliance`).
  - Free-text search across `name`, `workType`, `notes`, and `category`.
  - Roaming Friction dropdown (`All`, `Very Low`, `Low` [includes Very Low], `Medium` [includes Low–Med]).
  - **Zero-MVR Only** checkbox (`p.mvrStatus === 'Zero MVR'`).
- **15-Platform Directory (`PLATFORM_MATRIX`):** Covers DataAnnotation/Outlier, dscout/UserTesting, Prolific/CloudResearch Connect, PeopleReady JobStack, Instawork, Qwick (w/ Gigpro), Wonolo, GigSmart & Shiftsmart, Craigslist Gigs & Local Boards, TaskRabbit, iVueit/WeGoLook/ProxyPics, Quiktrak & TrendSource, Field Agent/Observa/Gigwalk/Mobee, Market Force/BestMark/PrestoShopper/iSecretShop, and Survey Merchandiser — each with 2026 pay, payout speed, friction badge, MVR status, road rules, and a dedicated `pupFriendlyNote`.
- **What to Skip in Late 2026 (`SKIP_IN_2026`):** Dark `tactile-ink` callout warning against **NATIX Drive&** (`DISCONTINUED`), **Hivemapper / Bee Maps** (`MONEY TRAP`), **Premise** (`LOW YIELD`), and **Checkr / MVR-Gated Courier & Rideshare Apps** (`SKIP / MVR GATE`).

---

### `/playbook` — Daily OS & 14-Day Launch Plan ([`src/pages/PlaybookPage.tsx`](../src/pages/PlaybookPage.tsx))
- **Four-Horizon Advance Planning Cadence (`FOUR_HORIZONS`):**
  - `01` **4–6 Weeks Out:** Onboarding Sprint (slow-vetting approvals + 3–10 local PA unlock jobs).
  - `02` **2–3 Weeks Out:** Base & Anchor Lock (7–28 day hub stays, lodging discounts, target ZIP updates).
  - `03` **72 Hours Out:** Corridor & Backhaul Sweep (on-route inspections, Craigslist vetting, vet/temp checks).
  - `04` **8:00 PM Nightly:** 15-Minute Route Lock (geofence check, 2-mile ribbon microtasks, SoloRoute/MyWay sequence).
- **Anchor-First, Corridor-Stack Workday Blueprint:** Proportional horizontal timeline (`07:30`, `08:30–16:30`, `16:45`, `20:30 $0-Mi`) paired with four operating rules (Anchor First, Two-Mile Ribbon Rule, Zero Courier Drag, Zero-Mile Evenings).
- **Ops, Safety & Two-Pups Kit:** Three tactical cards covering Mobile Ops & Connectivity (SoloRoute, MyWay, Spoke, RoadWarrior Pro, Stride, Hurdlr Premium, Starlink Mini `$149` promo through Nov 30, 2026), 4-Step Craigslist & Defensive Geofence Safety, and the Two-Pups Winter Corridor Kit (dynamic `crew` pup names).
- **Persistent 14-Day Pre-Departure Launch Checklist (`LAUNCH_CHECKLIST_PHASES`):**
  - 12 items (`c1`–`c12`) grouped across 4 phases (`Days 1–2`, `Days 3–5`, `Days 6–12`, `Days 13–14`), with items `c4` and `c9` checked by default in `AppContext`.
  - Saves automatically to `localStorage` (`tr_checklist_v2`) with live completion count, percentage badge, tactile progress bar, and a **Clear All** reset button.

---

### `/taxes-compliance` — Taxes, State Lines & Coverage ([`src/pages/TaxesCompliancePage.tsx`](../src/pages/TaxesCompliancePage.tsx))
- **IRS Publication 463 Itinerant-Worker Rule:** Explains why travelers without a permanent duplicate-expense tax home cannot deduct motels, travel meals, or inter-city drives, alongside what *is* deductible on Schedule C (local business miles, business share of phone/hotspot/Starlink, routing/mileage subscriptions, platform fees).
- **2026 Mid-Year Split Mileage & 1099 Thresholds:** Highlights the split standard mileage rate (`72.5¢/mi` Jan–Jun via IR-2025-128; `76.0¢/mi` Jul–Dec via IR-2026-29) and 2026 Form 1099-NEC (`$2,000`), Form 1099-K (`>$20,000` AND `>200` transactions), and Schedule SE (`$400` net profit, `15.3%`) rules.
- **Multi-State Nonresident Filing Map (`STATE_TAX_RULES`):** 3-column breakdown of `0% Wage Tax` hubs, `Statutory Buffer States`, and `1-Day Filing Trigger` states, with a CTA to `/calculators`.
- **Auto Insurance & PA MVR / Screening Reference:** Details personal auto delivery exclusions (`~$150/mo` personal policy vs. `$15–$30/mo` courier endorsement), Pennsylvania's 10-year employment MVR lookback, PA Clean Slate, Philadelphia's amended FCRSS ordinance (effective Jan 6, 2026), and a direct link to the Checkr Candidate Portal (`https://candidate.checkr.com`). Uses inline clickable [`Cite`](../src/components/Cite.tsx) links throughout.

---

### `/family` — For My Family ([`src/pages/FamilyPage.tsx`](../src/pages/FamilyPage.tsx))
- **Reassuring Plain-English Brief:** Dynamically personalized with `crew.pupOneName`, `crew.pupTwoName`, `crew.departureTown`, and `crew.targetDepartureNote`, paired with `/images/pups-copilots.jpg`.
- **One-Click Copy Summary (`handleCopyBrief`):** Copies a formatted 6-line road-trip summary populated with live calculator metrics (`totalCoreSurvival`, `soloCoreSurvival`, `pupMonthlyTotal`, `mpg`, `insurance`, `workdaysToBreakEven`) to the clipboard (using `navigator.clipboard.writeText` with a hidden `<textarea>` + `document.execCommand('copy')` fallback).
- **Live Financial Proof Strip:** 4 synced cards showing Monthly Essentials + Pups, Workdays to Cover Bills, Target Monthly Savings Cushion (plus 3-month projection `metrics.netAfterPersonal * 3`), and `0 Courier Apps` rig protection.
- **Pup Care & Personal Safety Standards:** Plain-English commitments covering mild winter climates, vehicle temperature discipline, glovebox vet/microchip papers, verified platforms, 5G/Starlink connectivity, and an immediate exit ramp.
- **Checkpoint Schedule & Photo Dispatches:** Displays the 7 main-spine stops (`CORRIDOR_STOPS.slice(0, 7)`) with their `familyCheckpointNote`, followed by the 4 most recent Photo Relic cards (`photos.slice(0, 4)`).

---

### `/sources` — Verified Citations Directory ([`src/pages/SourcesPage.tsx`](../src/pages/SourcesPage.tsx), [`src/components/Cite.tsx`](../src/components/Cite.tsx))
- **178 Indexed Research Citations (`ALL_SOURCES`):** Auto-classified into five categories (`Platforms & Pay`, `Lodging & Events`, `Taxes & Mileage`, `Insurance & Screening`, `Tools & Fuel`).
- **Search, Filter & Compact Toggle:** Shows the first 36 entries by default; automatically expands when searching by domain/keyword, bare citation number (`139`), or bracketed citation (`[139]`), when choosing a category, or when clicking **Expand All 178 Sources**.
- **Deep-Linked Inline Citations (`Cite.tsx`):** Every `[N]` superscript badge links to `/sources#src-N`. On arrival, `SourcesPage` auto-expands the full directory, clears active search/category filters, highlights `#src-N` in `primary-fixed`, and scrolls it smoothly into center view (`120 ms` delay after render).

---

## 3. 35mm Photo Relic Contact Sheet & Crew Personalizer

### Photo Relic Editorial Cards ([`src/components/PhotoRelicCard.tsx`](../src/components/PhotoRelicCard.tsx))
- Pairs an unaltered `4:3` photograph above (with a mono `frameNumber` corner stamp) with a warm paper `.film-grain` memory plate below displaying `dateTag`, `coords`, Fraunces serif title, field caption, location, and one of four inline SVG `RelicMark` glyphs (`horizon`, `pawtrail`, `camp`, `canyon`).
- Ships with 4 default frames in `DEFAULT_PHOTO_JOURNAL` (`src/data/corridorStops.ts`):
  1. `EXP 01 / 36` — *Outrunning the Bucks County Squall* (`/images/hero-snow-to-sun.jpg`, `horizon`)
  2. `EXP 08 / 36` — *The Co-Pilots at Golden Hour* (`/images/pups-copilots.jpg`, `pawtrail`)
  3. `EXP 19 / 36` — *Morning Dispatch & DIY Coffee* (`/images/camp-coffee-journal.jpg`, `camp`)
  4. `EXP 31 / 36` — *Sonoran Dusk Toward Quartzsite* (`/images/desert-corridor-sunset.jpg`, `canyon`)

### Crew Personalizer & Device Photo Uploads ([`src/components/CrewPersonalizerModal.tsx`](../src/components/CrewPersonalizerModal.tsx))
- **Crew Profile Form:** Edits `pupOneName` (default `Rigatoni`), `pupTwoName` (default `Penne`), `rigName` (`30-MPG Southbound Rig`), `departureTown` (`Bucks County, PA`), and `targetDepartureNote`. Updates propagate immediately across the active session in the header, map control strip, calculators, playbook, and `/family` brief.
  - *Persistence:* `crew` reads and writes to `wh_crew_v3` in `localStorage`, so custom pup, rig, and departure edits persist across reloads.
- **Client-Side Photo Upload:** Accepts any image file up to `4,000,000` bytes (~4 MB) via `FileReader.readAsDataURL()`, stamps it with `frameNumber: 'USER ROLL · LIVE'`, the active waypoint's name, coordinates, and temperature, `relicStyle: 'pawtrail'`, and `accentColor: '#9d3e07'`, and prepends it to the contact sheet (capped at 8 user photos in `tr_user_photos_v2`). Uploaded frames display a remove (`×`) button on the card.
