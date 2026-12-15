import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { usePageImages } from '../utils/pageImages';
import { CORRIDOR_STOPS } from '../data/corridorStops';
import { PhotoRelicCard } from '../components/PhotoRelicCard';
import { PublishedCalculatorSpotlight } from '../components/PublishedCalculatorSpotlight';
import { PinnedSnapshotBanner } from '../components/RichPostBody';

export const FamilyPage: React.FC = () => {
  const { crew, budget, metrics, photos, posts, pinnedSnapshot } = useApp();
  const pageImages = usePageImages();
  const [copied, setCopied] = useState(false);
  const familyPosts = posts.filter((p) => p.status === 'published' && p.showOnFamily);

  const breakEvenLabel = metrics.canBreakEven
    ? `${metrics.workdaysToBreakEven.toFixed(1)} days/mo`
    : 'Review Stack';

  const familyTextSummary = [
    `Winter Road-Trip Plan (${crew.departureTown} → Warm South) with ${crew.pupOneName} & ${crew.pupTwoName}`,
    `• Why now: Leaving cold Bucks County PA winter for 64–72°F southern winter weather so both pups stay comfortable & active.`,
    `• Lean Monthly Baseline: ~$${Math.round(metrics.totalCoreSurvival)}/mo total ($${Math.round(metrics.soloCoreSurvival)} solo survival + $${metrics.pupMonthlyTotal} pup food/vet/care, ${budget.mpg} MPG, $${budget.insurance}/mo auto insurance).`,
    `• How Work Works: ~${breakEvenLabel} stacked workdays (remote AI/UX, verified shifts, store audits & direct local work — no risky high-mileage courier driving) covers all monthly bills.`,
    `• Main Hubs: NC/GA warm transit → Texas (0% tax) → Tucson & Phoenix winter event season → Quartzsite desert basecamp.`,
    `• Safety & Check-Ins: Always verified face-to-face work, 5G/Starlink connectivity, updated vet/microchip papers in the glovebox, and regular checkpoint texts along the route.`,
  ].join('\n');

  const handleCopyBrief = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(familyTextSummary);
      } else {
        const ta = document.createElement('textarea');
        ta.value = familyTextSummary;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Warm, Reassuring Editorial Family Header */}
      <section className="tactile-card rounded-2xl p-5 sm:p-7 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container border border-ink-border font-label-sm text-label-sm uppercase">
              <span className="material-symbols-outlined text-[15px] material-symbols-filled">
                favorite
              </span>
              For My Family · Plain-English Trip Brief
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-on-surface leading-tight">
              This Isn’t Impulsive — It’s Mapped, Budgeted, and Built Around {crew.pupOneName} &amp; {crew.pupTwoName}
            </h2>

            <p className="text-body-md text-on-surface-variant leading-relaxed">
              I built this whole playbook so you can see every piece of the plan clearly—the real math, where we’re stopping, how I’m earning steady income along the way without burning out the car, and how {crew.pupOneName} and {crew.pupTwoName} stay safe, warm, and well-cared-for every single day.
            </p>

            <div className="p-3.5 rounded-xl bg-topo-parchment border-2 border-ink-border text-sm font-medium text-on-surface">
              <span className="font-label-sm text-[10px] uppercase text-primary block mb-0.5">
                Current Mission Note
              </span>
              {crew.targetDepartureNote}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopyBrief}
                className="tactile-pill px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md uppercase inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? 'Copied Update Text!' : 'Copy Summary to Text Family'}</span>
              </button>
              <Link
                to="/winter-hubs"
                className="tactile-pill px-4 py-2.5 rounded-xl bg-topo-parchment text-on-surface font-label-md text-label-md uppercase inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">map</span>
                <span>See Live Route Map</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border-2 border-ink-border shadow-tactile-md">
              <img
                src={pageImages.familyHero}
                alt="Two adventure dogs resting comfortably on a warm wool camp blanket looking over sunlit desert mesas"
                className="w-full aspect-[4/3] object-cover"
              />
              <div className="bg-topo-parchment px-4 py-2.5 text-xs font-serif italic text-on-surface">
                {crew.pupOneName} &amp; {crew.pupTwoName} — warm 64–72°F southern winter days instead of icy Bucks County snowstorms.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Most Recently Saved & Exported Admin Calculator Spotlight */}
      <PublishedCalculatorSpotlight compact />

      {/* Live Synced Financial Proof (Zero-Jargon) */}
      <section className="space-y-4">
        <div>
          <span className="font-label-sm text-label-sm uppercase text-primary">
            1. The Real Money Math (Live From My Calculator)
          </span>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Low Fixed Costs = Zero Debt &amp; Real Cushion
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="tactile-card rounded-xl p-4 space-y-1">
            <span className="font-label-sm uppercase text-on-surface-variant">
              Monthly Essentials + Pups
            </span>
            <div className="font-kpi-lg text-kpi-lg text-secondary tabular-nums">
              ${Math.round(metrics.totalCoreSurvival).toLocaleString()}/mo
            </div>
            <p className="text-xs text-on-surface-variant">
              Covers ${budget.insurance} auto insurance, gas ({budget.mpg} MPG), groceries, phone, laundry, and ${metrics.pupMonthlyTotal} dedicated to dog food &amp; vet care.
            </p>
          </div>

          <div className="tactile-card rounded-xl p-4 space-y-1">
            <span className="font-label-sm uppercase text-on-surface-variant">
              Workdays to Cover Bills
            </span>
            <div className="font-kpi-lg text-kpi-lg text-primary tabular-nums">
              ~{breakEvenLabel}
            </div>
            <p className="text-xs text-on-surface-variant">
              Working ~1 structured day per week (shifts, local events, remote online tasks) covers 100% of core survival costs.
            </p>
          </div>

          <div className="tactile-card rounded-xl p-4 space-y-1">
            <span className="font-label-sm uppercase text-on-surface-variant">
              Target Monthly Savings Cushion
            </span>
            <div className="font-kpi-lg text-kpi-lg text-on-surface tabular-nums">
              {metrics.netAfterPersonal >= 0 ? '+' : '-'}$
              {Math.abs(Math.round(metrics.netAfterPersonal)).toLocaleString()}/mo
            </div>
            <p className="text-xs text-on-surface-variant">
              Left over AFTER essentials, pup care, sightseeing, and snacks—projected at ${Math.round(metrics.netAfterPersonal * 3).toLocaleString()} saved over 3 months.
            </p>
          </div>

          <div className="tactile-ink rounded-xl p-4 space-y-1">
            <span className="font-label-sm uppercase text-primary-fixed-dim">
              Insurance &amp; Rig Protected
            </span>
            <div className="font-kpi-lg text-kpi-lg text-inverse-on-surface">
              0 Courier Apps
            </div>
            <p className="text-xs text-inverse-on-surface/80">
              No DoorDash/Uber wear-and-tear on the car. Work is remote online, on-foot store audits, and pre-booked local event shifts.
            </p>
          </div>
        </div>
      </section>

      {/* Two-Pups Care & Safety Standards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="tactile-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-lg bg-secondary-container text-on-secondary-container border border-ink-border flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">pets</span>
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              How {crew.pupOneName} &amp; {crew.pupTwoName} Stay Safe &amp; Thriving
            </h3>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-on-surface-variant leading-relaxed">
            <li>• <strong className="text-on-surface">Escaping Extreme Cold:</strong> Moving from 28°F Pennsylvania winter squalls to mild 64–72°F southern winter highs means safe daily trail walks and zero freezing nights.</li>
            <li>• <strong className="text-on-surface">Strict Vehicle Temp Rule:</strong> Pups are never left in a hot car—in-person shifts are scheduled during cool morning/evening hours, paired with house-sits, or backed up by remote zero-mile work right beside them.</li>
            <li>• <strong className="text-on-surface">Vet &amp; Gear Readiness:</strong> Updated rabies/vaccine paperwork &amp; microchip IDs stay in the glovebox, plus a dedicated ${budget.pupVetReserve}/mo vet/preventatives reserve and desert paw-care kit.</li>
          </ul>
        </div>

        <div className="tactile-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-lg bg-primary-fixed text-on-primary-fixed border border-ink-border flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">shield</span>
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Personal Safety, Connectivity &amp; Check-Ins
            </h3>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-on-surface-variant leading-relaxed">
            <li>• <strong className="text-on-surface">Verified Work Only:</strong> National staffing platforms (PeopleReady, Instawork, Qwick), established remote sites (DataAnnotation, UserTesting), and strict 4-step in-person vetting on any local gig.</li>
            <li>• <strong className="text-on-surface">Always Reachable:</strong> Dedicated 5G mobile hotspot (with Starlink Mini option for remote desert camping) so calls, location pins, and photos always go through.</li>
            <li>• <strong className="text-on-surface">Zero-Stress Exit Ramp:</strong> Staying in 0%-tax &amp; affordable hubs with cash reserves means I can book a motel room or head back to PA immediately if weather, car, or family ever needs it.</li>
          </ul>
        </div>
      </section>

      {/* Route Check-In Milestones */}
      <section className="tactile-parchment rounded-2xl p-5 space-y-4">
        <div>
          <span className="font-label-sm text-label-sm uppercase text-primary">
            Where We’ll Check In Along the Way
          </span>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Bucks County, PA → Southwest Checkpoint Schedule
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CORRIDOR_STOPS.slice(0, 7).map((stop) => (
            <div
              key={stop.id}
              className="rounded-xl bg-card-cream border-2 border-ink-border p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs font-mono font-bold text-primary">
                <span>STOP 0{stop.order + 1} · {stop.milesFromStart.toLocaleString()} MI</span>
                <span>{stop.winterTempF}°F</span>
              </div>
              <div className="font-extrabold text-sm text-on-surface">{stop.name}</div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {stop.familyCheckpointNote}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pinned Calculator Snapshot & Family Road Dispatches */}
      {(pinnedSnapshot || familyPosts.length > 0) && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                Fresh From the Road Journal
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface">
                Pinned Numbers &amp; Latest Family Dispatches
              </h3>
            </div>
            <Link
              to="/journal"
              className="tactile-pill px-3.5 py-1.5 rounded-xl bg-topo-parchment text-on-surface font-label-sm text-label-sm uppercase inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px] text-primary">
                auto_stories
              </span>
              <span>Open Full Journal</span>
            </Link>
          </div>

          {pinnedSnapshot && <PinnedSnapshotBanner snapshot={pinnedSnapshot} compact />}

          {familyPosts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {familyPosts.slice(0, 4).map((post) => (
                <Link
                  key={post.id}
                  to={`/journal?post=${encodeURIComponent(post.slug)}`}
                  className="group tactile-card rounded-2xl overflow-hidden bg-card-cream flex flex-col sm:flex-row transition-transform hover:-translate-y-0.5"
                >
                  {post.coverImage && (
                    <div className="sm:w-44 aspect-[16/10] sm:aspect-auto bg-canyon-ink border-b-2 sm:border-b-0 sm:border-r-2 border-ink-border shrink-0 overflow-hidden">
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="p-4 flex flex-col justify-between gap-2 min-w-0">
                    <div className="space-y-1">
                      <div className="font-mono text-[11px] font-bold text-primary">
                        {post.date} · {post.locationLabel}
                      </div>
                      <h4 className="font-serif text-lg font-extrabold text-on-surface leading-snug line-clamp-2">
                        {post.title}
                      </h4>
                      <p className="text-xs text-on-surface-variant line-clamp-2">
                        {post.subtitle}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-secondary inline-flex items-center gap-1">
                      <span>Read full dispatch</span>
                      <span className="material-symbols-outlined text-[15px]">
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Shared Photo Dispatches Preview */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Visual Dispatches From the Road
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Latest Frames from {crew.pupOneName}, {crew.pupTwoName} &amp; the Camera
            </h3>
          </div>
          <Link
            to="/journal?view=gallery"
            className="text-xs font-extrabold text-primary hover:underline inline-flex items-center gap-1"
          >
            <span>See all {photos.length} frames</span>
            <span className="material-symbols-outlined text-[15px]">north_east</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {photos.slice(0, 4).map((photo) => (
            <PhotoRelicCard key={photo.id} entry={photo} />
          ))}
        </div>
      </section>
    </div>
  );
};
