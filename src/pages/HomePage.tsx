import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { usePageImages } from '../utils/pageImages';
import { CORRIDOR_STOPS } from '../data/corridorStops';
import { PhotoRelicCard } from '../components/PhotoRelicCard';
import { PublishedCalculatorSpotlight } from '../components/PublishedCalculatorSpotlight';
import { Cite } from '../components/Cite';
import type { PhotoJournalEntry } from '../data/types';

export const HomePage: React.FC = () => {
  const {
    activeStop,
    activeStopIndex,
    setActiveStopIndex,
    thawSouthStep,
    crew,
    photos,
    removeUserPhoto,
    metrics,
    budget,
    includePupsInCore,
    setIncludePupsInCore,
  } = useApp();

  const pageImages = usePageImages();
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoJournalEntry | null>(null);

  const warmthPct = Math.round(
    Math.min(100, Math.max(8, ((activeStop.winterTempF - 24) / 50) * 100))
  );

  return (
    <div className="flex flex-col gap-8">
      {/* ===================================================================== */}
      {/* HERO: BUCKS COUNTY PA SNOW -> SOUTHWEST SUN EDITORIAL SPREAD          */}
      {/* ===================================================================== */}
      <section className="relative overflow-hidden rounded-2xl tactile-card p-5 sm:p-7">
        {/* Subtle Stitch SVG Topographic Watermark */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-52 w-52 text-track-tan opacity-45"
          fill="none"
          viewBox="0 0 120 120"
        >
          <path
            d="M10 60C25 30 55 20 85 35C105 45 115 70 95 95C75 115 40 110 20 90C5 75 2 72 10 60Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M22 62C34 40 56 32 78 44C94 52 100 72 86 88C70 104 44 100 28 84C18 74 16 70 22 62Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M36 64C44 50 58 46 72 54C82 60 85 72 76 82C66 92 48 89 39 79C33 72 32 69 36 64Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-topo-parchment px-2.5 py-1 font-label-sm text-label-sm uppercase text-on-surface border border-ink-border">
                FIELD EDITION 2026–2027
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-label-sm text-label-sm uppercase border border-ink-border ${
                  activeStop.snowIntensity > 0.25
                    ? 'bg-frost-slate text-frost-ink'
                    : 'bg-secondary-container text-on-secondary-container'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]">
                  {activeStop.weatherIcon}
                </span>
                {activeStop.name} · {activeStop.winterTempF}°F
              </span>
            </div>

            <h2 className="font-headline-lg-mobile sm:font-display-lg text-headline-lg-mobile sm:text-4xl lg:text-[42px] lg:leading-[48px] text-on-surface tracking-tight">
              Roll South Before the Freeze — Work Lean, Keep 25+ Days Free
            </h2>

            <p className="text-body-md text-on-surface-variant leading-relaxed max-w-2xl">
              A real, ground-tested winter road-trip operating manual for leaving{' '}
              <strong className="text-on-surface">{crew.departureTown}</strong> with{' '}
              <strong className="text-on-surface">
                {crew.pupOneName} &amp; {crew.pupTwoName}
              </strong>
              . Pair a lean <strong className="text-on-surface">{budget.mpg} MPG</strong>{' '}
              baseline and zero-rent lodging arbitrage with a four-tier non-courier work stack
              so just a few focused workdays cover the entire month.
            </p>

            {/* Interactive Snow-to-Sun Thaw Progress Strip */}
            <div className="tactile-parchment rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-on-surface flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">
                    thermostat
                  </span>
                  Escape the Snow Meter: {activeStop.weatherLabel}
                </span>
                <span className="font-mono font-bold text-primary tabular-nums">
                  {activeStop.milesFromStart.toLocaleString()} mi south
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-track-tan border border-ink-border overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  animate={{
                    width: `${warmthPct}%`,
                    backgroundColor:
                      activeStop.snowIntensity > 0.35 ? '#3b6ea5' : '#9d3e07',
                  }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase text-on-surface-variant">
                <button
                  type="button"
                  onClick={() => setActiveStopIndex(0)}
                  className="hover:text-primary transition-colors"
                >
                  28°F Bucks Co. PA
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStopIndex(3)}
                  className="hover:text-primary transition-colors"
                >
                  64°F Texas (0% Tax)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStopIndex(6)}
                  className="hover:text-primary transition-colors"
                >
                  72°F Arizona Desert
                </button>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                to="/calculators"
                className="tactile-pill inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 font-label-md text-label-md uppercase text-on-primary"
              >
                <span className="material-symbols-outlined text-[18px]">calculate</span>
                <span>Open Calculators</span>
              </Link>
              <Link
                to="/winter-hubs"
                className="tactile-pill inline-flex items-center gap-1.5 rounded-xl bg-topo-parchment px-4 py-2.5 font-label-md text-label-md uppercase text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">
                  explore
                </span>
                <span>Explore Winter Hubs</span>
              </Link>
              <button
                type="button"
                onClick={thawSouthStep}
                className="tactile-pill inline-flex items-center gap-1.5 rounded-xl bg-canyon-ink px-4 py-2.5 font-label-md text-label-md uppercase text-inverse-on-surface"
              >
                <span className="material-symbols-outlined text-[18px] text-primary-fixed-dim">
                  south_west
                </span>
                <span>
                  {activeStopIndex < 6 ? 'Thaw South →' : 'Reset PA Snow'}
                </span>
              </button>
              <Link
                to="/family"
                className="tactile-pill inline-flex items-center gap-1.5 rounded-xl bg-secondary-container px-4 py-2.5 font-label-md text-label-md uppercase text-on-secondary-container"
              >
                <span className="material-symbols-outlined text-[18px] material-symbols-filled">
                  favorite
                </span>
                <span>Share Family Brief</span>
              </Link>
            </div>
          </div>

          {/* Right Editorial 35mm Hero Visual */}
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border-2 border-ink-border shadow-tactile-md bg-canyon-ink">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={pageImages.homeHero}
                  alt="Compact road-trip car with two dogs driving out of snowy Pennsylvania pines into sunlit Southwest canyon road"
                  className="h-full w-full object-cover"
                />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-canyon-ink/85 backdrop-blur-sm text-inverse-on-surface text-[11px] font-mono">
                  <span>35MM · BUCKS CO. → AZ</span>
                  <span className="text-primary-fixed-dim font-bold">
                    {crew.pupOneName} &amp; {crew.pupTwoName} ON BOARD
                  </span>
                </div>
              </div>
              <div className="bg-topo-parchment px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-serif italic text-on-surface">
                  "{activeStop.photoPromptNote}"
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* ADMIN PUBLISHED MOST-RECENT CALCULATOR SPOTLIGHT                      */}
      {/* ===================================================================== */}
      <PublishedCalculatorSpotlight showAdminLink />

      {/* ===================================================================== */}
      {/* 2x2 TACTILE STITCH KPI GRID (SYNCED LIVE TO CALCULATORS)              */}
      {/* ===================================================================== */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Live Baseline Readout
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Winter Hijinks: Solo + Two Pups Numbers
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIncludePupsInCore((v) => !v)}
            className={`tactile-pill px-3 py-1.5 rounded-full font-label-sm text-label-sm uppercase flex items-center gap-1.5 ${
              includePupsInCore
                ? 'bg-secondary text-on-secondary'
                : 'bg-topo-parchment text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">pets</span>
            <span>
              {includePupsInCore
                ? `Incl. ${crew.pupOneName} & ${crew.pupTwoName} (+$${metrics.pupMonthlyTotal}/mo)`
                : 'Pure Solo Baseline ($0 Pup Add-on)'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="tactile-card rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                Core Survival Floor
              </span>
              <span className="material-symbols-outlined text-[18px] text-secondary">
                shield
              </span>
            </div>
            <div className="mt-2 font-kpi-lg text-kpi-lg text-on-surface tabular-nums">
              ${Math.round(metrics.totalCoreSurvival).toLocaleString()}
              <span className="text-sm font-bold text-on-surface-variant">/mo</span>
            </div>
            <span className="mt-1 font-label-sm text-label-sm text-secondary">
              {includePupsInCore
                ? `$${Math.round(metrics.soloCoreSurvival)} SOLO + $${metrics.pupMonthlyTotal} PUPS`
                : `${budget.mpg} MPG · $${budget.insurance} INS · $${budget.lodging} LODGING`}
            </span>
          </div>

          <div className="tactile-card rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                Workdays to Break Even
              </span>
              <span className="material-symbols-outlined text-[18px] text-primary">
                trending_up
              </span>
            </div>
            <div className="mt-2 font-kpi-lg text-kpi-lg text-primary tabular-nums">
              {metrics.canBreakEven ? metrics.workdaysToBreakEven.toFixed(1) : 'N/A'}
              <span className="text-sm font-bold text-on-surface-variant"> days/mo</span>
            </div>
            <span className="mt-1 font-label-sm text-label-sm text-on-surface-variant">
              AT ~${Math.round(metrics.dailyNetDirect)} NET / STACKED DAY
            </span>
          </div>

          <div className="tactile-card rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                {budget.mpg} MPG Pump Cost
              </span>
              <span className="material-symbols-outlined text-[18px] text-tertiary">
                local_gas_station
              </span>
            </div>
            <div className="mt-2 font-kpi-lg text-kpi-lg text-on-surface tabular-nums">
              ${metrics.fuelPerMile.toFixed(3)}
              <span className="text-sm font-bold text-on-surface-variant">/mi</span>
            </div>
            <span className="mt-1 font-label-sm text-label-sm text-secondary">
              VS. $0.76/MI IRS H2 WRITE-OFF
            </span>
          </div>

          <div className="tactile-ink rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1">
              <span className="font-label-sm text-label-sm uppercase text-primary-fixed-dim">
                Open Days / Month
              </span>
              <span className="material-symbols-outlined text-[18px] text-primary-fixed-dim material-symbols-filled">
                savings
              </span>
            </div>
            <div className="mt-2 font-kpi-lg text-kpi-lg text-inverse-on-surface tabular-nums">
              {metrics.freeDaysPerMonth}+ Days
            </div>
            <span className="mt-1 font-label-sm text-label-sm text-secondary-fixed-dim">
              ROAM, SHOOT FILM &amp; LIVE LOCALLY
            </span>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* WHY PHOTO MICROTASKS ALONE FAIL VS. THE FOUR-TIER INCOME STACK        */}
      {/* ===================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 tactile-card rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm uppercase">
              <span className="material-symbols-outlined text-[14px]">warning</span>
              Why Shelf-Photo Apps Alone Fail
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Retail Photo Apps Cap Near $50–$200/Month
            </h3>
            <p className="text-body-sm text-on-surface-variant leading-relaxed">
              Independent earnings tests show photo-based retail audit apps (Field Agent,
              Observa, Gigwalk) top out around <strong className="text-on-surface">$50–$200/month</strong>{' '}
              (occasionally $300 on Gigwalk in dense corridors), netting ~$13–$16/hr after
              driving and reporting.<Cite num={1} /><Cite num={2} /> Paying late-2026 fuel ($3.59/gal US avg)<Cite num={18} /> plus extended-stay
              motels ($800–$1,500/mo)<Cite num={21} /> on microtasks alone produces a steep deficit.
            </p>
            <p className="text-body-sm text-on-surface-variant leading-relaxed">
              High-earning road travelers treat photo microtasks as{' '}
              <strong className="text-on-surface">"corridor frosting"</strong> layered strictly
              within 2 miles of a structured anchor workday—and cut lodging overhead by 70–87%
              through house-sitting, BLM desert basecamps, or car/camp setups.
            </p>
          </div>
          <Link
            to="/work"
            className="tactile-pill self-start px-3.5 py-2 rounded-lg bg-topo-parchment font-label-sm text-label-sm uppercase text-on-surface inline-flex items-center gap-1.5"
          >
            <span>Inspect All 15 Work Platforms</span>
            <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
          </Link>
        </div>

        <div className="lg:col-span-7 tactile-parchment rounded-2xl p-5 space-y-4">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              The Winning Architecture
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              The Four-Tier Income Stack + Lodging Arbitrage
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                num: '01',
                share: '57–62% Revenue Floor',
                title: 'Anchor Day Shifts & Local Gigs',
                desc: 'Pre-booked JobStack, Instawork, Qwick, Wonolo, or vetted Craigslist event/crew jobs ($16–$28/hr; TaskRabbit $30–$65/hr).',
                color: 'bg-canyon-ink text-inverse-on-surface',
              },
              {
                num: '02',
                share: 'High-Ticket Corridor',
                title: 'Field Inspections & Mystery Audits',
                desc: 'iVueit ($7–$50), WeGoLook/ProxyPics ($15–$65 roofs), BestMark & Market Force (plus meal/grocery reimbursements).',
                color: 'bg-primary text-on-primary',
              },
              {
                num: '03',
                share: '$0.00 Fuel Burn',
                title: 'Zero-Mile Remote AI & UX Sprints',
                desc: 'DataAnnotation ($25–$50+/hr), Outlier ($18–$50/hr), dscout ($25–$150/mission), UserTesting & Prolific from camp or house-sit.',
                color: 'bg-secondary text-on-secondary',
              },
              {
                num: '04',
                share: '70–87% Cost Cut',
                title: 'Lodging Arbitrage & Impulse Firewall',
                desc: '$0 car/camp, TrustedHousesitters, $180/season BLM LTVAs, or 44% monthly motel discounts—plus tracking pump snacks separately.',
                color: 'bg-primary-container text-on-primary-container',
              },
            ].map((tier) => (
              <div
                key={tier.num}
                className="rounded-xl bg-card-cream border-2 border-ink-border shadow-tactile-sm p-3.5 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-7 h-7 rounded-lg font-label-md text-label-md flex items-center justify-center ${tier.color}`}
                  >
                    {tier.num}
                  </span>
                  <span className="font-label-sm text-label-sm uppercase text-primary">
                    {tier.share}
                  </span>
                </div>
                <h4 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
                  {tier.title}
                </h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {tier.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* TWO KEY FIELD RULES: IMPULSE FIREWALL + MILEAGE ACCOUNTING            */}
      {/* ===================================================================== */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="tactile-card rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-tertiary-fixed text-tertiary border border-ink-border flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">local_gas_station</span>
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Rule 1: Separate Core Survival from Pump Impulse
            </h3>
          </div>
          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            Every time you walk inside a gas station for a honeybun, hot dog, candy, or bought
            coffee, log it in your separate <strong className="text-on-surface">Pump Impulse &amp; Fun</strong>{' '}
            bucket—never blended into fuel or core road survival ($565–$595 solo baseline). Capping
            unplanned stops saves{' '}
            <strong className="text-secondary tabular-nums">
              ${Math.round(metrics.twelveWkImpulseSaved).toLocaleString()}
            </strong>{' '}
            over a 12-week winter run.
          </p>
        </div>

        <div className="tactile-card rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-secondary-container text-on-secondary-container border border-ink-border flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">route</span>
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Rule 2: Split Transit Miles vs. Local Business Miles
            </h3>
          </div>
          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            <strong className="text-on-surface">Inter-city transit miles</strong> are highway
            miles relocating between towns or states (personal if you have no permanent tax home
            under IRS Pub. 463).{' '}
            <strong className="text-on-surface">Local business gig miles</strong> cover all work
            driving between shifts, audit stores, inspections, and local gigs—fully deductible on
            Schedule C at <strong className="text-secondary">72.5¢/mi</strong> (H1 2026) and{' '}
            <strong className="text-secondary">76¢/mi</strong> (H2 2026).
          </p>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* PHOTO RELIC EDITORIAL FIELD CONTACT SHEET (35MM + PUPS)               */}
      {/* ===================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              35mm Field Contact Sheet · Photo Relic Edition
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              The Visual Road Journal ({crew.pupOneName} &amp; {crew.pupTwoName})
            </h2>
            <p className="text-body-sm text-on-surface-variant mt-0.5">
              Truthful photographs above, quiet memory-print topographic marks below. Tap the
              paw icon in the top bar anytime to upload your real shots or rename the pups.
            </p>
          </div>
          <Link
            to="/winter-hubs"
            className="tactile-pill px-3.5 py-2 rounded-xl bg-canyon-ink text-inverse-on-surface font-label-sm text-label-sm uppercase inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px] text-primary-fixed-dim">
              map
            </span>
            <span>Open Interactive Route Map</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {photos.map((photo) => (
            <PhotoRelicCard
              key={photo.id}
              entry={photo}
              onSelect={setLightboxPhoto}
              onRemove={photo.isUserUpload ? removeUserPhoto : undefined}
            />
          ))}
        </div>
      </section>

      {/* Lightbox Modal for Inspecting Photos */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-canyon-ink/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLightboxPhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full bg-card-cream border-2 border-ink-border shadow-tactile-lg rounded-2xl overflow-hidden"
            >
              <div className="relative bg-canyon-ink">
                <img
                  src={lightboxPhoto.imageUrl}
                  alt={lightboxPhoto.title}
                  className="w-full max-h-[60dvh] object-contain"
                />
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-canyon-ink/85 text-inverse-on-surface border border-inverse-on-surface/30 flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
              <div className="p-5 bg-card-cream space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-primary font-bold">
                  <span>{lightboxPhoto.frameNumber} · {lightboxPhoto.dateTag}</span>
                  <span>{lightboxPhoto.coords}</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-on-surface">
                  {lightboxPhoto.title}
                </h3>
                <p className="text-body-sm text-on-surface-variant">
                  {lightboxPhoto.caption}
                </p>
                <div className="text-xs font-bold text-on-surface pt-1">
                  Location: {lightboxPhoto.location}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
