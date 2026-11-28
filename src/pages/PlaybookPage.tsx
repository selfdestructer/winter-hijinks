import React from 'react';
import { FOUR_HORIZONS, LAUNCH_CHECKLIST_PHASES } from '../data/checklist';
import { useApp } from '../context/AppContext';

export const PlaybookPage: React.FC = () => {
  const { checkedIds, toggleChecklistItem, clearChecklist, crew } = useApp();

  const totalItems = LAUNCH_CHECKLIST_PHASES.reduce((acc, g) => acc + g.items.length, 0);
  const completedCount = checkedIds.length;
  const pct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <section className="space-y-2">
        <span className="font-label-sm text-label-sm uppercase text-primary">
          Execution Manual · Advance Planning + Daily OS
        </span>
        <h2 className="font-headline-lg-mobile sm:font-headline-lg text-headline-lg-mobile sm:text-headline-lg text-on-surface">
          The 14-Day Launch Plan &amp; Daily Operating System
        </h2>
        <p className="text-body-sm text-on-surface-variant max-w-3xl">
          Most travelers burn out trying to book shifts <em>after</em> pulling into a new city. Separate advance onboarding from daily corridor execution so mornings start with zero hesitation.
        </p>
      </section>

      {/* Four-Horizon Advance Planning Cadence */}
      <section className="space-y-4">
        <div>
          <span className="font-label-sm text-label-sm uppercase text-primary">
            Multi-State Logistics
          </span>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            The Four-Horizon Advance Planning Cadence
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FOUR_HORIZONS.map((h) => (
            <article key={h.step} className="tactile-card rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-canyon-ink text-inverse-on-surface font-label-md flex items-center justify-center border border-ink-border">
                    {h.step}
                  </span>
                  <div>
                    <div className="font-label-sm text-[10px] uppercase text-primary">
                      {h.horizon}
                    </div>
                    <h4 className="font-headline-sm text-headline-sm text-on-surface">
                      {h.title}
                    </h4>
                  </div>
                </div>
              </div>
              <p className="text-xs font-semibold text-on-surface">{h.summary}</p>
              <ul className="space-y-1.5 text-xs text-on-surface-variant">
                {h.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <span className="text-primary font-black">•</span>
                    <span className="leading-relaxed">{b}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Anchor-First, Corridor-Stack Workday Blueprint */}
      <section className="tactile-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Daily Operating System
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Anchor-First, Corridor-Stack (15 Business Miles Total)
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm uppercase">
            10.0 hrs · $213 Gross · $1.75 Pump Fuel
          </span>
        </div>

        {/* Visual Timeline Bar */}
        <div className="flex w-full h-11 rounded-xl overflow-hidden border-2 border-ink-border text-[11px] font-extrabold text-white">
          <div
            className="bg-primary flex items-center justify-center px-1"
            style={{ width: '13%' }}
            title="07:30–08:15 Pre-Shift Microtask Cluster ($18 | 4 mi)"
          >
            07:30
          </div>
          <div
            className="bg-canyon-ink flex items-center justify-center px-2"
            style={{ width: '58%' }}
            title="08:30–16:30 Anchor Shift / Local Gig ($150 | 6 mi)"
          >
            08:30–16:30 Anchor Shift (~60% Floor)
          </div>
          <div
            className="bg-primary-container flex items-center justify-center px-1"
            style={{ width: '12%' }}
            title="16:45–17:30 Return Inspection ($20 | 5 mi)"
          >
            16:45
          </div>
          <div
            className="bg-secondary flex items-center justify-center px-1"
            style={{ width: '17%' }}
            title="20:30–21:30 Zero-Mile Remote ($25 | 0 mi)"
          >
            20:30 $0-Mi
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl bg-topo-parchment border border-ink-border p-3 space-y-1">
            <div className="font-extrabold text-on-surface">1. Anchor First</div>
            <p className="text-on-surface-variant">
              Lock ~60% of daily revenue before turning the key via a 7–8 hr pre-booked shift or confirmed Craigslist crew block.
            </p>
          </div>
          <div className="rounded-xl bg-topo-parchment border border-ink-border p-3 space-y-1">
            <div className="font-extrabold text-on-surface">2. Two-Mile Ribbon Rule</div>
            <p className="text-on-surface-variant">
              Only claim Field Agent, Observa, Gigwalk, Presto, or iVueit stops within 2–3 miles of your existing route. Zero 12-mile detours for $6!
            </p>
          </div>
          <div className="rounded-xl bg-topo-parchment border border-ink-border p-3 space-y-1">
            <div className="font-extrabold text-on-surface">3. Zero Courier Drag</div>
            <p className="text-on-surface-variant">
              Skipping courier/delivery apps preserves $150/mo personal auto insurance and avoids high-mileage vehicle wear.
            </p>
          </div>
          <div className="rounded-xl bg-topo-parchment border border-ink-border p-3 space-y-1">
            <div className="font-extrabold text-on-surface">4. Zero-Mile Evenings</div>
            <p className="text-on-surface-variant">
              Cap driving after dinner. Bank $20–$35+ via DataAnnotation, Outlier, UserTesting, or dscout beside {crew.pupOneName} &amp; {crew.pupTwoName}.
            </p>
          </div>
        </div>
      </section>

      {/* Essential Mobile Operations Stack + Safety Protocols */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="tactile-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">smartphone</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Mobile Ops &amp; Connectivity Stack
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-on-surface-variant">
            <li>
              <strong className="text-on-surface">Routing (Google Maps caps at 10 stops):</strong>{' '}
              <strong>SoloRoute</strong> (20 stops/day free; $7.99/mo Pro), <strong>MyWay</strong> (15 stops/route free; $9.99/mo), <strong>Spoke</strong> (formerly Circuit, $9.99–$19.99/mo), or <strong>RoadWarrior Pro</strong> ($14.99/mo).
            </li>
            <li>
              <strong className="text-on-surface">Mileage &amp; Tax Logs:</strong>{' '}
              <strong>Stride</strong> (100% free unlimited GPS logging) or <strong>Hurdlr Premium</strong> ($8.34–$9.99/mo for quarterly federal &amp; state tax estimates).
            </li>
            <li>
              <strong className="text-on-surface">Desert Internet:</strong>{' '}
              <strong>Starlink Mini</strong> $149 promo kit through <strong>Nov 30, 2026</strong> (reg. $249); Roam $55/100GB, $80/300GB, $175 Unlimited. House-sit/motel travelers can stick to a 5G hotspot.
            </li>
          </ul>
        </div>

        <div className="tactile-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-tertiary">verified_user</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              4-Step Craigslist &amp; Geofence Safety
            </h3>
          </div>
          <ol className="space-y-1.5 text-xs text-on-surface-variant list-decimal pl-4">
            <li>Deal strictly with local hirers you verify face-to-face at a real jobsite or public business.</li>
            <li>Reject any mailed check, cashier’s check, money order, or “buy equipment from vendor” offer immediately.</li>
            <li>Never pay upfront fees for certifications, E&amp;O insurance, or unverified background links.</li>
            <li>Never text photos of your driver’s license, SSN, or bank info before meeting in person.</li>
          </ol>
          <div className="p-2.5 rounded-lg bg-topo-parchment border border-ink-border/40 text-[11px] text-on-surface">
            <strong>Defensive Geofence Check-In:</strong> Enable Precise Location on Instawork, GigSmart &amp; Shiftsmart; screenshot arrival screen + storefront number + manager name if ever turned away.
          </div>
        </div>

        <div className="tactile-parchment rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">pets</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Two-Pups Winter Corridor Kit
            </h3>
          </div>
          <ul className="space-y-1.5 text-xs text-on-surface-variant">
            <li>• <strong className="text-on-surface">Temp Discipline:</strong> Never leave {crew.pupOneName} or {crew.pupTwoName} in a warm car during midday sun — schedule shifts early morning, at night, or from a house-sit/daycare.</li>
            <li>• <strong className="text-on-surface">Bucks County Cold Start:</strong> 12V heated blanket, paw balm against PA road salt, insulated wool pad.</li>
            <li>• <strong className="text-on-surface">Southwest Desert Gear:</strong> Cholla cactus tweezers, 2-gallon water jug, shade mesh screens, updated rabies/microchip papers in glovebox.</li>
          </ul>
        </div>
      </section>

      {/* Interactive 14-Day Pre-Departure Launch Checklist (Exact Stitch Checkbox Design) */}
      <section className="tactile-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary text-[24px]">
              fact_check
            </span>
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                Saved Automatically in Browser
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface">
                14-Day Pre-Departure Launch Checklist
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed border border-ink-border font-label-md text-label-md tabular-nums">
              {completedCount}/{totalItems} ({pct}%)
            </span>
            <button
              type="button"
              onClick={clearChecklist}
              className="text-xs font-bold text-on-surface-variant hover:text-tertiary underline"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Tactile Progress Bar */}
        <div className="h-3.5 w-full overflow-hidden rounded-full bg-track-tan border-2 border-ink-border">
          <div
            className="h-full bg-secondary transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LAUNCH_CHECKLIST_PHASES.map((group) => (
            <div
              key={group.id}
              className="rounded-xl bg-topo-parchment border-2 border-ink-border p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-headline-sm text-sm text-on-surface">{group.phase}</h4>
                <span className="px-2 py-0.5 rounded bg-canyon-ink text-primary-fixed-dim font-label-sm text-[10px] uppercase">
                  {group.badge}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {group.items.map((item) => {
                  const isChecked = checkedIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg p-3 border border-ink-border transition-colors ${
                        isChecked ? 'bg-surface-container-low' : 'bg-card-cream'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleChecklistItem(item.id)}
                        className="sr-only"
                      />
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 border-ink-border transition-colors ${
                          isChecked
                            ? 'bg-secondary text-on-secondary'
                            : 'bg-card-cream text-transparent'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]">check</span>
                      </span>
                      <span
                        className={`text-xs leading-relaxed ${
                          isChecked
                            ? 'line-through text-on-surface-variant opacity-75'
                            : 'text-on-surface font-medium'
                        }`}
                      >
                        {item.tag && (
                          <span className="inline-block mr-1.5 px-1.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-mono text-[9px] font-bold uppercase align-middle">
                            {item.tag}
                          </span>
                        )}
                        {item.text}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
