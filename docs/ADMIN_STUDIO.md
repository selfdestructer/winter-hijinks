# Hijinks Studio (`/admin/*`) — Operator & Technical Reference

**Hijinks Studio** ([`src/pages/AdminStudioPage.tsx`](../src/pages/AdminStudioPage.tsx)) is the back-office command center, calculator publishing bridge, OSRM route & POI workbench, Markdown/shortcode blog composer, 35mm media & page-image manager, Google Sheets exporter, and GitHub-backed CMS for **Winter Hijinks** (`https://life.ettilapse.com/admin`).

---

## 1. Authentication & Access Control

### Environment Variables ([`src/utils/clerkConfig.ts`](../src/utils/clerkConfig.ts))

| Variable | Default / Fallback | Purpose |
| :--- | :--- | :--- |
| `VITE_CLERK_PUBLISHABLE_KEY` | `''` (unconfigured) | Clerk publishable key (`pk_test_...` or `pk_live_...`) for Clerk app `CLERK_APP_ID = 'app_3MtCFwkThLgWrGvZm04wLM7YkKG'`. |
| `VITE_ADMIN_EMAILS` | `'nick@ettilapse.com'` | Comma-separated allowlist of admin email addresses (case-insensitive, trimmed). |

`IS_CLERK_CONFIGURED` evaluates to `true` only when `VITE_CLERK_PUBLISHABLE_KEY` matches `/^pk_(test|live)_[A-Za-z0-9]+/` and does **not** contain placeholder substrings (`YOUR_` or `...`).

### Authorization Rules (`isAdminUser(user)`)
A signed-in Clerk user is granted Studio access when **either** condition holds:
1. `user.publicMetadata?.role === 'admin'`, **or**
2. `user.primaryEmailAddress?.emailAddress` (or any entry in `user.emailAddresses`) matches an address in `ADMIN_EMAILS`.

### `<AdminClerkGate>` Lifecycle ([`src/components/AdminClerkGate.tsx`](../src/components/AdminClerkGate.tsx), [`src/App.tsx`](../src/App.tsx))

In `src/App.tsx`, `/admin/*` wraps `<AdminStudioPage />` inside `<AdminClerkGate>`:

```mermaid
flowchart TD
  A["/admin/* Request"] --> B{"IS_CLERK_CONFIGURED?"}
  B -- "No (Local Dev Fallback)" --> F["Render AdminStudioPage Directly"]
  B -- "Yes (ClerkProvider Active)" --> C{"Auth & User Loaded?"}
  C -- "Loading" --> C1["Checking admin session…"]
  C -- "Loaded: Signed Out" --> D["Render Clerk SignIn (routing='hash', forceRedirectUrl='/admin', fallbackRedirectUrl='/admin')"]
  C -- "Loaded: Signed In" --> E{"isAdminUser(user)?"}
  E -- "No" --> E1["Admin Access Required Card + Back to Site + SignOutButton"]
  E -- "Yes" --> F
```

- **Local Development Fallback (`!IS_CLERK_CONFIGURED`):** `<App />` skips `<ClerkProvider>` and `<AdminClerkGate>` renders `<AdminStudioPage />` directly so `npm run dev` / `npm run preview` work out of the box without Clerk credentials.
- **Signed-Out State:** Renders the **Hijinks Studio Admin** lock screen with `<SignIn routing="hash" forceRedirectUrl="/admin" fallbackRedirectUrl="/admin" />` and a `Back to Winter Hijinks` link (`/`).
- **Unauthorized Account State:** Displays `Admin Access Required` with the signed-in email address, a `Back to Site` link (`/`), and `<SignOutButton redirectUrl="/">`.

### Global Header & Mobile Navigation Entrypoints ([`src/components/AppShell.tsx`](../src/components/AppShell.tsx))
- **Top Bar (`HeaderClerkAuth`):**
  - When `IS_CLERK_CONFIGURED` is `true` and signed out (`<Show when="signed-out">`), renders a dark tactile **`Login`** button navigating to `/admin`.
  - When signed in (`<Show when="signed-in">`), renders Clerk's `<UserButton />`, plus a sage **`Admin`** shortcut pill (visible across mobile and desktop viewports) whenever `isAdminUser(user)` is `true`.
  - When `IS_CLERK_CONFIGURED` is `false`, renders a **`Login`** pill linking directly to `/admin`.
- **Navigation Menus:** Desktop persistent nav (`DESKTOP_NAV`) includes **`Studio`** (`/admin`), and the mobile **`More`** bottom sheet includes **`Hijinks Studio`** (`/admin`).

---

## 2. Studio Shell & 6-Tab Workspace

`AdminStudioPage.tsx` provides:
- **Top Studio Command Bar:**
  - Desktop sidebar collapse toggle (`PanelLeftClose` / `PanelLeftOpen`, switching between `w-64` expanded and `w-[68px]` icon-rail on `lg+` viewports).
  - Breadcrumb (`HIJINKS STUDIO > {Active Tab}`) and crew subtitle (`Back-Office Command · {crew.pupOneName} & {crew.pupTwoName} Edition`).
  - Pulsing **`LOCAL AUTO-SAVE`** indicator badge.
  - **`View Public /journal`** link (`/journal`) and **`New Dispatch`** quick-action button (creates a draft post pre-populated with the active corridor stop's temperature and `[calc:survival]`, then switches to the `composer` tab).
- **Navigation Tabs (`type StudioTab`):**

| Tab ID | Sidebar Title (`shortLabel`) | Full Label | Live Badge |
| :--- | :--- | :--- | :--- |
| `'overview'` | `Overview` | `Overview & Snapshot Lab` | `'PINNED'` (when a snapshot is pinned) |
| `'calculators'` | `Calculators` | `Calculators Bridge (7 Tools)` | Active admin calculator # (`'1'`–`'7'`) |
| `'routes'` | `Route Map` | `Route & POI Map Planner` | `CORRIDOR_STOPS.length` (`'9'`) |
| `'composer'` | `Composer` | `Story & Blog Composer` | `'{published}/{total}'` posts |
| `'media'` | `Media` | `Media & Gallery Manager` | `allMedia.length` |
| `'export'` | `Sheets & Live` | `Sheets, Ledger & Publish` | `tripLogs.length` |

*(When expanded on desktop, the sidebar footer also displays the **Active Corridor Hub** card showing `activeStop.name`, `winterTempF`, `taxTier`, and `gasPriceNov2026`.)*

---

## 3. Complete Tab-by-Tab Operator Guide

### Tab 1: Overview & Snapshot Lab (`activeTab === 'overview'`)

#### A. Live Top KPI Strip (4 Cards)
1. **Core + Pups Floor:** `metrics.totalCoreSurvival` `/mo` (`soloCoreSurvival` + `pupMonthlyTotal`).
2. **Break-Even Pace:** `metrics.workdaysToBreakEven` `d/mo` (`N/A` if `!metrics.canBreakEven`), daily net keep (`dailyNetDirect`), and `freeDaysPerMonth`.
3. **Logged Biz Miles & IRS:** Cumulative `$0.76/mi` H2 2026 IRS write-off across all `tripLogs` (`allBizMiles * 0.76`).
4. **Dispatches & Roll:** Count of published posts, active gallery frames (`photos.length`), drafts, and saved snapshots.

#### B. Calculator Scenario Lab & Public Snapshot Pinning
- **Quick-Tweak Controls:** Adjusts `budget` live in `AppContext` (automatically marking `lastAdminCalculator = 'survival'`):
  - 7 range sliders: **Monthly Target Income** (`$800–$4,500`, step `50`), **Rig Fuel Economy** (`15–50 MPG`, step `1`), **Monthly Transit Miles** (`0–2,000 mi`, step `25`), **Monthly Local Work Miles** (`0–1,200 mi`, step `25`), **Monthly Lodging / Camp** (`$0–$1,400/mo`, step `25`), **Two-Pup Food & Treats** (`$40–$260/mo`, step `5`), and **Pump Impulse Cap / Stop** (`$0–$18/stop`, step `1`).
  - 1 direct numeric self-input: **Fuel Price (`$/gal`)** (`min=0.5`, `max=12`, `step=0.01`, fallback `3.59`).
  - Shortcut buttons: **`Open All 7 Calculators`** (switches to `calculators` tab) and **`Public View`** (`/calculators`).
- **Capturing, Pinning & Deleting Financial Snapshots:**
  - Enter an optional label and click **`Capture Calculator Snapshot`**.
  - When **`Pin this snapshot banner to public /journal & /family pages`** (`pinOnCapture`, default checked) is enabled, capturing calls `saveAndPublishCalculatorBridge('survival', { label, pinSnapshot: true })` — simultaneously updating `publishedBridge` and pinning the new `CalculatorSnapshot`. When unchecked, calls `captureSnapshot(snapLabel, false, 'survival')`.
  - In **Saved Calculator Snapshots**, **`Pin Public` / `Pinned`** (`togglePinSnapshot(id)`) enforces a single active public banner across `/journal` and `/family`; clicking the trash icon (`deleteSnapshot(id)`) removes the snapshot and records its ID in `wh_deleted_ids_v1`.

#### C. 1-Minute Road & Work Logger (`TripLogEntry`)
- Appends audit-ready road/work rows to `tripLogs` (`wh_triplogs_v1`), feeding both the **Trip & Business Ledger** (`export` tab) and the **Sync Trip Ledger** button in Calculator 3 (`TaxStatesCalc`).
- **Inputs:** `Date`, `Corridor Stop Preset` (auto-fills town & state from `CORRIDOR_STOPS`), `Stop / Town Name`, `State` (`maxLength=5`, uppercased), `Transit Mi`, `Biz Mi ($0.76)`, `Work Hrs` (step `0.5`), `Gross ($)`, `Fuel ($)`, `Pups ($)`, `Impulse ($)`, and `Shift / Trail Notes`.
- **Live Preview & Submit:** Displays `Auto Net Cash Flow` (`gross - fuel - pups - impulse`) and `IRS H2 Deduction` (`bizMi * 0.76`) before clicking **`Append to Trip & Business Ledger`**.

> **Note on Crew Profile (`wh_crew_v3`):** Studio reads `crew` (`pupOneName`, `pupTwoName`, `rigName`, `departureTown`, `targetDepartureNote`) from `AppContext` (`DEFAULT_CREW`: `Rigatoni` & `Penne`, `30-MPG Southbound Rig`, `Bucks County, PA`). After commit `1f55467` removed the public header paw trigger, crew fields persist via `wh_crew_v3` in `localStorage` (with [`CrewPersonalizerModal.tsx`](../src/components/CrewPersonalizerModal.tsx) retained as a standalone component in `src/components/`).

---

### Tab 2: Calculators Bridge (`activeTab === 'calculators'`)

Embeds [`CalculatorSuite`](../src/components/CalculatorSuite.tsx) in `mode="admin"`, exposing all 7 calculators (`CALCULATOR_ORDER` in [`src/utils/calculatorEngine.ts`](../src/utils/calculatorEngine.ts)):

| Tab Order | `CalculatorId` | `shortLabel` | Component | Headline Published Metric |
| :-: | :--- | :--- | :--- | :--- |
| `1` | `'survival'` | `1. Survival & Firewall` | `SurvivalFirewallCalc.tsx` | Monthly Core Floor + Pups (`$/mo`) |
| `2` | `'daily'` | `2. Daily Stack Builder` | `DailyStackCalc.tsx` | Stacked Workday Net (`$/day`) |
| `3` | `'tax'` | `3. 2026 Tax & States` | `TaxStatesCalc.tsx` | IRS Mileage Deduction (`$`) |
| `4` | `'lodging'` | `4. Lodging & House-Sits` | `LodgingCalc.tsx` | N-Day Best Stay Cost (`$`) |
| `5` | `'corridor'` | `5. Route Fuel & Runway` | `CorridorRunwayCalc.tsx` | Multi-Week Ending Cash Reserve (`$`) |
| `6` | `'gigmix'` | `6. Platform Mix & Yield` | `GigMixCalc.tsx` | Monthly Mix Net Take-Home (`$/mo`) |
| `7` | `'mileage'` | `7. Tank & Mileage Log` | `MileageTankCalc.tsx` | Measured Real-World MPG (`MPG`) |

#### How `publishedBridge` & `saveAndPublishCalculatorBridge()` Work
1. **Change Tracking:** `AppContext` computes `hasUnsavedBridgeChanges` by comparing `lastAdminCalculator`, `includePupsInCore`, `budget`, `dailyBlocks`, `taxCalc`, `lodgingCalc`, `corridorCalc`, `gigMixCalc`, and `mileageCalc` against `publishedBridge`. The Bridge header displays **`UNSAVED CHANGES`** or **`SAVED FOR VISITORS`**, and a green dot marks the currently published tab on the 7-pill switcher.
2. **Saving & Exporting from the Bridge Bar:**
   - **`Save for Visitors`:** Calls `saveAndPublishCalculatorBridge(activeTab, { label, pinSnapshot: true })`, freezing all 7 calculator states + `activeTab` into `publishedBridge` (`wh_published_calc_bridge_v1`), updating `wh_synced_calc_at_v1`, and pinning a matching `CalculatorSnapshot`.
   - **`Save & Export to Sheets`:** Runs `saveAndPublishCalculatorBridge(...)` and then:
     - If a Google Apps Script Web App URL is set (`wh_sheets_webhook_v1`), dispatches `{ calculatorBridge, snapshot, latestLog, latestFuelEntry }` via `dispatchToSheetsWebhook()`.
     - If no webhook URL is set, copies tab-separated `buildCalculatorBridgeRows(bridge, '\t')` to the clipboard for instant `Ctrl+V` into Google Sheets.
3. **Where Visitors See `publishedBridge`:**
   - [`PublishedCalculatorSpotlight`](../src/components/PublishedCalculatorSpotlight.tsx) renders on **`/`** (with `Edit in Studio` link), **`/family`** (`compact`), **`/journal`** (`compact`), and inside any blog post containing `[calc:latest]`.
   - **`/calculators`** (`mode="visitor"`) opens automatically on `publishedBridge.activeCalculator` (unless overridden by `?calc=<id>`) and includes a **`Load Admin Saved ({shortLabel})`** button (`resetCalculatorsToPublished()`).
4. **Auto-Publish on Spreadsheet Export:** Clicking **`Copy Active Calculator Bridge (TSV)`**, **`Active Calc CSV (Auto-Publishes)`**, or **`Send to Shared Google Sheet`** on the `export` tab also calls `saveAndPublishCalculatorBridge(lastAdminCalculator, { pinSnapshot: true })` automatically so live spotlights never drift from exported spreadsheet rows.

---

### Tab 3: Route & POI Map Planner (`activeTab === 'routes'`, [`src/components/AdminRoutePlanner.tsx`](../src/components/AdminRoutePlanner.tsx))

An interactive Leaflet route-engineering and dog-logistics workbench initialized from the 9 `CORRIDOR_STOPS`.

- **Live Road Routing (OSRM + Haversine Fallback):**
  - Queries `GET https://router.project-osrm.org/route/v1/driving/{lng,lat;...}?overview=full&geometries=geojson` whenever `stops`, `budget.mpg`, or `budget.gasPrice` change.
  - Computes per-leg and total driving **miles** (`distance * 0.000621371`), **drive hours** (`duration / 3600`), and **estimated fuel cost** (`(miles / mpg) * gasPrice`), badged **`OSRM Live Roads`**.
  - Falls back seamlessly if offline or rate-limited to `haversineMiles * 1.18` road distance and `58 mph` average speed, badged **`Est. Road Distance`**.
- **Place Search (OpenStreetMap Nominatim):**
  - Queries `GET https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=us,ca,mx&q={query}`.
  - Each search hit provides **`+ Stop`** and **`+ POI`** buttons that append to the itinerary and `flyTo(lat, lng)` at zoom `12`.
- **Interactive Map Click Modes & 6 POI Categories:**
  - Toggle between **`Inspect`**, **`+ Click Map: Stop`**, and **`+ Click Map: POI`**.
  - Supported `PlannerPoi['category']` types (`POI_META`):
    - `'dog-park'` — `🐾 Dog Park` (`#15803d`)
    - `'vet'` — `🩺 24h Vet` (`#b91c1c`)
    - `'camp'` — `⛺ Camp / LTVA` (`#b45309`)
    - `'fuel'` — `⛽ Fuel / Rest` (`#0369a1`)
    - `'wifi'` — `💻 Work / Wi-Fi` (`#6d28d9`)
    - `'scenic'` — `📷 Scenic` (`#0f766e`)
- **1-Click Corridor POI Scouting (Overpass API):**
  - Clicking **`Scout Dog Parks & Vets`** on any stop sends a `POST` query to `https://overpass-api.de/api/interpreter` (`[out:json][timeout:15]`):
    - `node["leisure"="dog_park"](around:12000,lat,lng)` (**12 km** radius)
    - `node["amenity"="veterinary"](around:12000,lat,lng)` (**12 km** radius)
    - `node["tourism"="camp_site"](around:15000,lat,lng)` (**15 km** radius)
  - Deduplicates by `osm-{id}` and pins up to 8 nearby results per scout click.
- **Reordering, 360° Street View, Persistence & CSV Export:**
  - Reorder stops (`ArrowUp` / `ArrowDown`), delete stops or POIs (`Trash2`), **`Fit Route`** (`fitBounds`), or click the **`RotateCcw`** reset button to restore the default 9 PA → AZ corridor stops and clear POIs.
  - Every stop card, POI row, and map marker popup includes an **`Open 360° Street View`** link (`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint={lat},{lng}`).
  - **`Export Route CSV`** downloads `winter-hijinks-route-plan-YYYY-MM-DD.csv` with 11 columns:
    `Type, Order, Name, State/Category, Lat, Lng, Leg Miles, Leg Drive Time, Est Fuel ($), Notes, Street View URL` (`STOP` rows followed by `POI` rows).
  - Persists automatically to `wh_admin_route_stops_v1` and `wh_admin_route_pois_v1`.

---

### Tab 4: Story & Blog Composer (`activeTab === 'composer'`, [`src/components/RichPostBody.tsx`](../src/components/RichPostBody.tsx))

#### A. Post Lifecycle & Metadata
- **Post Switcher:** Filter cards by `all`, `published`, or `draft`; click **`New Post`** to create a draft, **`Publish` / `Unpublish`** to toggle `status` (`'published' | 'draft'`), the **Heart** icon (`showOnFamily`) to surface/hide a published post on `/family`, or the **Trash** icon (`deletePost`, enabled when `posts.length > 1`, adding the ID to `wh_deleted_ids_v1`).
- **Metadata Controls:**
  - `Story Headline` (auto-generates URL `slug` via `slugifyTitle()`, up to 72 chars; deep-linkable at `/journal?post=<slug>`).
  - `Date` (`YYYY-MM-DD`), `Corridor Stop Link` (links `stopId` and auto-fills `locationLabel`), `Subtitle / Standfirst`, `Location Dateline`, and comma-separated `Tags`.
  - `Cover Image`: paste a URL or click **`Upload`** to compress a device photo (`compressImageFile(file, 1280, 0.82)`) and register it in `userPhotos`.
- **Editor View Modes:** Switch between **`split`** (Markdown source left + live `RichPostBody` preview right), **`write`**, and **`preview`**.

#### B. Supported Markdown & Hijinks Shortcodes (`RichPostBody.tsx`)

> **Syntax Rule:** Standalone images and bracketed shortcodes (`[calc:*]`, `[snapshot:*]`, `[gallery:*]`) must appear on their **own trimmed line**.

| Syntax | Rendered Output on `/journal` & Composer Preview |
| :--- | :--- |
| `# Heading 1` / `## Heading 2` / `### Heading 3` | Editorial Fraunces / Stitch section headings |
| `**bold**`, `*italic*`, `` `inline code` `` | Strong ink emphasis, serif italics, ochre mono badge |
| `> Pull quote text` | Left-bordered ochre pull-quote block (consecutive `>` lines merge) |
| `- Bullet item` or `* Bullet item` | Ochre-dotted unordered list |
| `---` | Dashed horizontal divider |
| `![Caption text](/images/... or data:image/...)` | Framed 35mm figure (`FIG · 35MM` caption bar) with click-to-enlarge lightbox |
| `[calc:latest]` | Compact `<PublishedCalculatorSpotlight compact />` showing the latest Admin-saved calculator |
| `[calc:survival]` · `[calc:daily]` · `[calc:tax]` · `[calc:lodging]` · `[calc:corridor]` · `[calc:gigmix]` · `[calc:mileage]` | Live 4-KPI summary card for that specific calculator with deep link to `/calculators?calc=<id>` |
| `[snapshot:<snapshot-id>]` | `<PinnedSnapshotBanner compact />` for the matching snapshot ID (e.g., `[snapshot:snap-launch-baseline-2026]`; falls back to the pinned snapshot or `snapshots[0]` if ID is missing) |
| `[gallery:id1,id2,id3]` | Responsive 2–4 column `35MM CONTACT STRIP` matching `allMedia` IDs (e.g., `roll-00`–`roll-04` or uploaded `media-*` IDs) with full-screen lightbox |

*(The toolbar's **`+ Inline Image`**, **`+ Photo Strip`**, and **`+ Embed Calculator Card`** drawers insert all of the above tags at the active cursor position.)*

---

### Tab 5: Media & 1-Click Page Images Manager (`activeTab === 'media'`)

#### A. Site Page Images — Easy 1-Click Replace ([`PageImagesManager.tsx`](../src/components/PageImagesManager.tsx), [`pageImages.ts`](../src/utils/pageImages.ts))
Backed by `useSyncExternalStore` and persisted to `wh_page_images_v1`, allowing instant replacement of the 3 main hero/banner images without editing code:

| Slot ID (`PageImageSlot`) | Studio Card Label | Target Route | Default Image (`defaultUrl`) |
| :--- | :--- | :---: | :--- |
| `'homeHero'` | `Home Page Hero` | `/` | `/images/hero-snow-to-sun.jpg` |
| `'familyHero'` | `For My Family Hero (Rigatoni & Penne)` | `/family` | `/images/pups-copilots.jpg` |
| `'winterHubsBanner'` | `Winter Hubs Banner` | `/winter-hubs` | `/images/desert-corridor-sunset.jpg` |

Each slot supports 4 actions:
1. **`Upload New Photo`** — resizes/compresses on an HTML5 `<canvas>` via `compressImageFile(file, 1400, 0.82)` (longest edge `<= 1400px`, JPEG `0.82`) and saves the Data URL to `wh_page_images_v1`.
2. **`Or pick from Gallery ({N})…`** — assigns any existing photo from `allMedia`.
3. **`Or paste image URL…` + `Set`** — assigns any local `/images/...` path or `https://...` URL.
4. **Reset button (`RotateCcw`)** — invokes `resetPageImage(slot)` to restore `defaultUrl`.

#### B. 35mm Photo Relic Library & HTML5 Canvas Compressor ([`imageCompressor.ts`](../src/utils/imageCompressor.ts))
- **Uploading & Linking:**
  - Set optional `Photo title`, `Location label`, `35mm caption / field note`, `Relic Mark` (`horizon`, `pawtrail`, `camp`, `canyon`), and the **`Show in public Site Gallery`** checkbox (`inGallery`).
  - **`Upload & Compress from Device`** runs `compressImageFile(file, 1280, 0.82)` (draws onto `#fffdf9` canvas, max `1280px` edge, JPEG `0.82`) and prepends to `userPhotos` (`tr_user_photos_v2`, capped at **60** entries).
  - **`Add by URL`** registers an external or `/images/...` asset without re-encoding.
- **Hiding, Restoring & Deleting Frames (`allMedia` vs. `photos`):**
  - `allMedia` merges `userPhotos` with the 5 built-in `DEFAULT_PHOTO_JOURNAL` frames (`roll-00` Asbury Park `EXP 00 / 36`, `roll-01` Bucks Co. `EXP 01 / 36`, `roll-02` Co-Pilots `EXP 08 / 36`, `roll-03` Camp Coffee `EXP 19 / 36`, `roll-04` Sonoran Dusk `EXP 31 / 36`).
  - Toggling **`In Site Gallery`** (`togglePhotoInGallery(id)`):
    - On user-uploaded items: flips `inGallery` (`true`/`false`), switching the card badge between **`IN GALLERY`** (shown on `/`, `/journal?view=gallery`, `/family`) and **`BLOG INLINE ONLY`** (available only for `[gallery:...]` / `![...]` embeds).
    - On the 5 built-in `roll-00`..`roll-04` frames: adds/removes the frame ID in `wh_hidden_gallery_ids_v1` so default frames can be hidden and restored anytime.
  - Clicking **`Remove`** (available on `isUserUpload: true` items) deletes the photo from `tr_user_photos_v2` and records its ID in `wh_deleted_ids_v1`.
  - **`Copy ![tag]`** copies Markdown syntax; **`Insert in Draft`** appends the image directly to the active post in Composer.

---

### Tab 6: Sheets, Ledger & Live GitHub Publish (`activeTab === 'export'`)

#### A. Trip & Business Ledger Table
Filterable audit table of all `tripLogs` (`wh_triplogs_v1`) by state, hub, notes, or date, showing per-row and footer totals for `Transit Mi`, `Biz Mi`, `Hrs`, `Gross`, `Fuel+Pup+Imp`, `Net Cash`, and `IRS ($0.76)`, with per-row delete (`deleteTripLog`).

#### B. Google Sheets Export Pipeline ([`src/utils/sheetsExport.ts`](../src/utils/sheetsExport.ts))

Supports three export channels — **1. Instant TSV Clipboard Copy** (`Ctrl+V` into Sheets), **2. CSV File Download**, and **3. 1-Click Google Apps Script Webhook POST**:

| Dataset | TSV Button | CSV Download Filename | Exact Columns |
| :--- | :--- | :--- | :--- |
| **Active Calculator Bridge** *(auto-publishes `publishedBridge`)* | `Copy Active Calculator Bridge (TSV)` | `winter-hijinks-calc-bridge-YYYY-MM-DD.csv` | `SavedAt, CalculatorId, CalculatorTitle, HeadlineLabel, HeadlineValue, Subline, KPI_1, KPI_2, KPI_3, KPI_4, InputsJSON, OutputsJSON` (12 cols) |
| **Tank Mileage Log** | `Copy Tank Mileage Log (TSV)` | `winter-hijinks-tank-mileage-YYYY-MM-DD.csv` | `Date, Location, State, PricePerGal, GallonsAdded, TotalCost, TankBefore, TankAfter, MilesAtHalfTank, MilesAtQuarterTank, TotalMilesDriven, Purpose, WorkMiles, PersonalMiles, MeasuredMPG, IRS_H2_WriteOff, Notes` (17 cols) |
| **Calculator Snapshots** | `Copy Calculator Snapshot (TSV)` | `winter-hijinks-snapshots-YYYY-MM-DD.csv` | `Label, CreatedAt, Stop, MPG, GasPrice, CoreSurvivalPlusPups, PupMonthly, BreakEvenDays, FreedomMargin, NetAfterPersonal, DailyGross, DailyNet, TwelveWkSaved, PinnedToPublic` (14 cols) |
| **Trip & Business Ledger** | `Copy Full Trip Ledger (TSV)` | `winter-hijinks-trip-ledger-YYYY-MM-DD.csv` | `Date, StopName, State, TransitMiles, BusinessMiles, HoursWorked, GrossEarned, FuelCost, PupSpend, ImpulseSpend, NetCashFlow, IRS_H2_076_WriteOff, Notes` (13 cols) |

- **Apps Script Webhook Receiver (`APPS_SCRIPT_SNIPPET` / `dispatchToSheetsWebhook`):**
  - Click **`Copy Google Apps Script Setup`** in Studio to view and copy the self-contained `doPost(e)` script.
  - Deploy in Google Sheets via **Extensions → Apps Script → Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone)** and paste the `/exec` URL into Studio (`wh_sheets_webhook_v1`).
  - Clicking **`Send to Shared Google Sheet`** auto-publishes the active calculator bridge and sends a `POST` (`mode: 'no-cors'`, `Content-Type: 'text/plain;charset=utf-8'`) that auto-creates and appends rows across **4 Google Sheet tabs**:
    1. `CalculatorBridge` (`SavedAt, CalculatorId, CalculatorTitle, HeadlineLabel, HeadlineValue, Subline, InputsJSON, OutputsJSON`)
    2. `Snapshots` (`Timestamp, CalcId, Label, Stop, MPG, Gas, Core+Pups, BreakEvenDays, DailyNet, MonthlyNet, 12WkSaved`)
    3. `TripLedger` (`Date, Stop, State, TransitMi, BizMi, Hours, Gross, Fuel, PupSpend, Impulse, NetCash, IRS_076_WriteOff, Notes`)
    4. `MileageLog` (`Date, Location, State, PricePerGal, Gallons, TotalCost, HalfTankMi, QuarterTankMi, TotalMi, Purpose, WorkMi, PersonalMi, MPG, Notes`)

#### C. GitHub-as-CMS Live Publish & JSON Backup (`public/content/site-content.json`)

- **How Public Visitors Receive Admin Updates (`AppContext.tsx`):**
  1. Studio builds a `SiteContentPayload` (`{ updatedAt, posts, tripLogs, snapshots, galleryPhotos, calculatorBridge }`).
  2. Clicking **`Publish Content Live to GitHub`** calls `buildSiteContentPayload(false)` (excluding `draft` posts so drafts remain private in browser `localStorage`), UTF-8 Base64-encodes the JSON via `encodeUtf8ToBase64()`, fetches the current file `sha` via `GET https://api.github.com/repos/{owner}/{repo}/contents/public/content/site-content.json?ref={branch}`, and commits via `PUT` (default repo `selfdestructer/winter-hijinks`, branch `main`).
  3. Vercel detects the commit on `main` and deploys the updated `public/content/site-content.json` to `https://life.ettilapse.com`.
  4. When any visitor loads the site, `AppContext` fetches `/content/site-content.json` (`cache: 'no-cache'`), merges new `posts`, `tripLogs`, `snapshots`, and `galleryPhotos` by `id` (skipping IDs in `wh_deleted_ids_v1`), and applies `remote.calculatorBridge` whenever `remote.calculatorBridge.savedAt` is newer than the visitor's `wh_synced_calc_at_v1` and local bridge timestamp.
- **JSON Backup (`Download site-content.json Backup`):**
  - Calls `buildSiteContentPayload(true)` (**including** `draft` posts) and downloads `site-content.json` locally. To restore a backup globally, commit that file to `public/content/site-content.json` (excluding any private drafts you don't want public).
- **Device-Only vs. Globally Published Data:**
  - **Published globally in `public/content/site-content.json`:** Published `posts`, `tripLogs`, `snapshots` (including `pinnedToPublic`), `galleryPhotos` (`userPhotos`), and `calculatorBridge` (all 7 calculator states + active spotlight).
  - **Browser-local (`localStorage` only):** Draft `posts`, `PageImagesManager` slot overrides (`wh_page_images_v1`), `AdminRoutePlanner` custom stops/POIs (`wh_admin_route_stops_v1`, `wh_admin_route_pois_v1`), `wh_hidden_gallery_ids_v1`, `wh_sheets_webhook_v1`, and `wh_gh_pat_remember_v1`.

---

## 4. State, `localStorage` Reference & Troubleshooting

### Complete Admin & Content `localStorage` Keys

| `localStorage` Key | Scope | Stored Data & Reset Behavior |
| :--- | :--- | :--- |
| `wh_published_calc_bridge_v1` | Bridge | Last saved `PublishedCalculatorBridge` + active spotlight summary |
| `wh_synced_calc_at_v1` | Bridge | ISO timestamp of last synced remote `calculatorBridge` |
| `wh_last_admin_calc_v1` | Studio | Most recently selected `CalculatorId` inside `/admin` |
| `tr_budget_v2`, `tr_include_pups_v2`, `tr_daily_blocks_v2`, `wh_tax_calc_v1`, `wh_lodging_calc_v1`, `wh_corridor_calc_v1`, `wh_gigmix_calc_v1`, `wh_mileage_calc_v1` | Calculators | Live interactive states across all 7 calculators (restorable to published baseline via **`Load Admin Saved`** on `/calculators`) |
| `wh_posts_v1` | Studio CMS | All published and draft `BlogPost[]` entries |
| `wh_triplogs_v1` | Studio CMS | All `TripLogEntry[]` rows in Trip & Business Ledger |
| `wh_snapshots_v1` | Studio CMS | Captured `CalculatorSnapshot[]` items |
| `tr_user_photos_v2` | Studio Media | Uploaded/linked `PhotoJournalEntry[]` items (max 60) |
| `wh_hidden_gallery_ids_v1` | Studio Media | IDs of built-in `roll-00`..`roll-04` frames hidden from public gallery |
| `wh_deleted_ids_v1` | Tombstones | Deleted post/log/snapshot/photo IDs prevented from re-merging on `/content/site-content.json` fetch |
| `wh_page_images_v1` | Page Images | Custom `homeHero`, `familyHero`, and `winterHubsBanner` overrides (reset per slot via `RotateCcw` button) |
| `wh_admin_route_stops_v1`, `wh_admin_route_pois_v1` | Route Planner | Custom OSRM itinerary stops & pinned/scouted POIs (reset via `RotateCcw` button in Route Planner) |
| `wh_sheets_webhook_v1` | Sheets Export | Saved Google Apps Script Web App `/exec` URL |
| `wh_gh_pat_remember_v1` | GitHub CMS | Optional browser-only GitHub PAT (cleared immediately when unchecking **Remember token**) |
| `wh_crew_v3` | Crew Profile | `Rigatoni` & `Penne`, rig name, departure town, and family note |

### Resetting Local Overrides vs. Published Site Content
- **Restore calculators to the published baseline:** Open `/calculators` and click **`Load Admin Saved ({shortLabel})`**, which calls `resetCalculatorsToPublished()`.
- **Restore a page hero/banner image:** Open `/admin` → **Media** → **Site Page Images** and click the **`RotateCcw`** reset icon on `Home Page Hero`, `For My Family Hero`, or `Winter Hubs Banner`.
- **Restore default PA → AZ planner stops:** Open `/admin` → **Route Map** and click the **`RotateCcw`** reset button next to `Export Route CSV`.
- **Force a clean re-hydration from live `public/content/site-content.json`:** In browser DevTools → Application → Local Storage, clear `wh_*` and `tr_*` keys (especially `wh_deleted_ids_v1`, `wh_posts_v1`, `wh_published_calc_bridge_v1`, `wh_synced_calc_at_v1`) and reload the page.

### Troubleshooting

1. **`/admin` opens without asking for a Clerk login (or Clerk sign-in doesn't appear):**
   - Check `VITE_CLERK_PUBLISHABLE_KEY` in your `.env` / Vercel project settings. If unset or containing placeholder text (`YOUR_` / `...`), `IS_CLERK_CONFIGURED` is `false` and `AdminClerkGate` intentionally bypasses auth for local development. Ensure you redeploy/restart Vite after setting `VITE_CLERK_PUBLISHABLE_KEY`.
2. **Signed in via Clerk, but seeing `"Admin Access Required"`:**
   - Your signed-in Clerk email is not listed in `VITE_ADMIN_EMAILS` (default `nick@ettilapse.com`) and your Clerk user `publicMetadata` does not contain `{ "role": "admin" }`. Either add your email to `VITE_ADMIN_EMAILS` (comma-separated) or set `{"role": "admin"}` in Clerk Dashboard → Users → Public metadata.
3. **GitHub Live Publish returns `401`, `403`, or `404`:**
   - Verify the fine-grained GitHub Personal Access Token has **Repository permissions → Contents: Read and write** on `selfdestructer/winter-hijinks` (and hasn't expired), and verify `Repository` is formatted as `owner/repo` with `Branch` set to `main`.
4. **Google Apps Script Webhook sends without error, but rows don't appear in Google Sheets:**
   - Because Apps Script requires `mode: 'no-cors'` from browser clients, `fetch()` returns an opaque response even if Apps Script hits a permission gate. In Google Apps Script, ensure you deployed as **Web app**, **Execute as: Me**, and **Who has access: Anyone** (not *"Anyone with Google account"*), and click **Deploy → Manage deployments → Edit → New version** whenever updating `doPost(e)`.
5. **Shortcode (`[calc:survival]`, `[gallery:...]`, `[snapshot:...]`) renders as plain text in a blog post:**
   - `RichPostBody.tsx` matches shortcodes on their own standalone line (`^\[calc:([^\]]+)\]$`). Surround the shortcode with blank lines and ensure there are no trailing spaces or surrounding bold/list markers on the same line, and confirm the `<id>` is one of `'latest' | 'survival' | 'daily' | 'tax' | 'lodging' | 'corridor' | 'gigmix' | 'mileage'`.
