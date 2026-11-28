import React from 'react';
import { Link } from 'react-router-dom';
import { STATE_TAX_RULES } from '../data/checklist';
import { Cite } from '../components/Cite';

export const TaxesCompliancePage: React.FC = () => {
  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <section className="space-y-2">
        <span className="font-label-sm text-label-sm uppercase text-primary">
          Margin Protection · 2026 Federal, Multi-State, Insurance &amp; Screening
        </span>
        <h2 className="font-headline-lg-mobile sm:font-headline-lg text-headline-lg-mobile sm:text-headline-lg text-on-surface">
          Taxes, Crossing State Lines &amp; Coverage Rules
        </h2>
        <p className="text-body-sm text-on-surface-variant max-w-3xl">
          Three regulatory details quietly cost traveling workers hundreds or thousands of dollars: the IRS itinerant-worker rule, 1-day nonresident state filing triggers, and personal auto delivery exclusions.
        </p>
      </section>

      {/* IRS Pub 463 + 2026 Split Mileage + 1099 Thresholds */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 tactile-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-primary text-on-primary border border-ink-border flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">account_balance</span>
            </span>
            <div>
              <span className="font-label-sm text-[10px] uppercase text-primary">
                IRS Publication 463
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                The "Itinerant Worker" Tax-Home Rule
              </h3>
            </div>
          </div>

          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            If you give up your northern apartment/home base and travel continuously without maintaining ongoing duplicate living expenses at a bona fide permanent tax home, the IRS classifies you as an <strong className="text-on-surface">itinerant worker</strong>.<Cite num={153} /> Your tax home follows you wherever you work—making motels, RV parks, travel meals, and inter-city drives <strong className="text-tertiary">non-deductible personal expenses</strong>.
          </p>

          <div className="rounded-xl bg-secondary-container/35 border-2 border-ink-border p-4 space-y-2">
            <div className="font-label-md text-label-md uppercase text-on-secondary-fixed-variant">
              What IS Fully Deductible on Schedule C
            </div>
            <ul className="space-y-1.5 text-xs text-on-surface">
              <li>• Every <strong>local business mile</strong> driven between shifts, audit stores, inspection sites, and local gigs.<Cite num={139} /><Cite num={161} /></li>
              <li>• Business share of your <strong>cell phone &amp; hotspot data plan</strong> (and Starlink Roam business % if used for remote work).<Cite num={150} /></li>
              <li>• Routing &amp; mileage subscriptions (SoloRoute, MyWay, Hurdlr) and platform/payout fees.<Cite num={141} /><Cite num={149} /></li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="tactile-ink rounded-2xl p-5 space-y-3">
            <span className="font-label-sm text-label-sm uppercase text-primary-fixed-dim">
              Rare IRS Mid-Year Split (2026)
            </span>
            <h3 className="font-headline-sm text-headline-sm text-inverse-on-surface">
              2026 Standard Mileage Rates<Cite num={139} />
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-inverse-surface border border-outline/40 p-3">
                <div className="text-[10px] font-bold uppercase text-outline-variant">
                  Jan 1 – Jun 30, 2026
                </div>
                <div className="font-kpi-lg text-kpi-lg text-primary-fixed-dim tabular-nums">
                  72.5¢/mi
                </div>
                <div className="text-[10px] text-inverse-on-surface/70">IR-2025-128</div>
              </div>
              <div className="rounded-xl bg-inverse-surface border border-primary/70 p-3">
                <div className="text-[10px] font-bold uppercase text-secondary-fixed-dim">
                  Jul 1 – Dec 31, 2026
                </div>
                <div className="font-kpi-lg text-kpi-lg text-secondary-fixed-dim tabular-nums">
                  76.0¢/mi
                </div>
                <div className="text-[10px] text-inverse-on-surface/70">IR-2026-29</div>
              </div>
            </div>
            <p className="text-xs text-inverse-on-surface/80">
              Watch the IRS year-end notice for the 2027 rate taking effect January 1, 2027.
            </p>
          </div>

          <div className="tactile-parchment rounded-2xl p-4 space-y-2 text-xs">
            <div className="font-headline-sm text-sm text-on-surface">
              New 2026 Form 1099 Thresholds<Cite num={163} /><Cite num={168} />
            </div>
            <p className="text-on-surface-variant">
              • <strong>Form 1099-NEC:</strong> Raised from $600 to <strong>$2,000</strong> for 2026 payments (indexed starting 2027).
            </p>
            <p className="text-on-surface-variant">
              • <strong>Form 1099-K:</strong> Restored to <strong>&gt;$20,000 gross AND &gt;200 transactions</strong>.
            </p>
            <p className="text-on-surface font-semibold">
              • Every dollar of net self-employment income stays legally taxable; <strong>Schedule SE (15.3%)</strong> triggers at <strong>$400</strong> combined net profit.
            </p>
          </div>
        </div>
      </section>

      {/* Multi-State Nonresident Filing Map */}
      <section className="tactile-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Tax Foundation Jan 1, 2026 Data
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Multi-State Nonresident Filing Map
            </h3>
          </div>
          <Link
            to="/calculators"
            className="tactile-pill px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm uppercase"
          >
            Test Your Stops in Tax Calculator →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-secondary-container/35 border-2 border-ink-border p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-sm text-on-secondary-fixed-variant">
                0% Wage Income Tax
              </span>
              <span className="px-2 py-0.5 rounded bg-secondary text-on-secondary font-mono text-[10px] font-bold">
                IDEAL HUBS
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              {STATE_TAX_RULES.zeroTax.map((s) => (
                <div key={s.code} className="p-2 rounded-lg bg-card-cream border border-ink-border/30">
                  <div className="flex justify-between font-extrabold">
                    <span>{s.name} ({s.code})</span>
                    <span className="text-secondary">{s.gas}</span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">{s.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-primary-fixed/40 border-2 border-ink-border p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-sm text-on-primary-fixed-variant">
                Statutory Buffer States
              </span>
              <span className="px-2 py-0.5 rounded bg-primary text-on-primary font-mono text-[10px] font-bold">
                SAFE LAYOVER
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              {STATE_TAX_RULES.bufferStates.map((s) => (
                <div key={s.code} className="p-2 rounded-lg bg-card-cream border border-ink-border/30">
                  <div className="flex justify-between font-extrabold">
                    <span>{s.name} ({s.code})</span>
                    <span className="text-primary">{s.rule}</span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">{s.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-tertiary-fixed/50 border-2 border-ink-border p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-sm text-on-tertiary-fixed-variant">
                1-Day Filing Trigger
              </span>
              <span className="px-2 py-0.5 rounded bg-tertiary text-on-tertiary font-mono text-[10px] font-bold">
                BATCH OR SKIP
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATE_TAX_RULES.oneDayTrigger.map((code) => (
                <span
                  key={code}
                  className="px-2.5 py-1 rounded-md bg-card-cream border border-ink-border font-mono text-xs font-extrabold text-tertiary"
                >
                  {code}
                </span>
              ))}
            </div>
            <p className="text-xs text-on-surface leading-relaxed">
              Treat 1-day states as either <strong>pure sightseeing transit days</strong> (all apps offline) or <strong>4–5 week earning hubs</strong> (like Phoenix/Tucson mega-events). Screenshot daily earnings &amp; tag miles by state before crossing every border!
            </p>
          </div>
        </div>
      </section>

      {/* Auto Insurance & PA MVR / Checkr Screening Reference */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="tactile-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">directions_car</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Auto Insurance &amp; Delivery Exclusion Rules
            </h3>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Standard personal auto policies typically exclude commercial courier/delivery and for-hire driving. Skipping delivery and rideshare apps keeps your vehicle strictly aligned with personal travel and non-courier work—preserving your <strong className="text-on-surface">~$150/month personal policy</strong> without adding a $15–$30/month rideshare/delivery endorsement.
          </p>
          <div className="rounded-xl bg-topo-parchment border border-ink-border p-3 text-xs text-on-surface space-y-1">
            <div className="font-extrabold">Before Departing — Ask Your Insurer in Writing:</div>
            <p className="text-on-surface-variant">
              Confirm how your personal policy treats occasional non-courier business-use commuting/appointments (such as driving to a W-2 shift or property photo stop) and keep personal vs. local business miles cleanly logged in Stride.
            </p>
          </div>
        </div>

        <div className="tactile-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">policy</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Pennsylvania MVR, Clean Slate &amp; Screening Reference
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-on-surface-variant leading-relaxed">
            <li>
              <strong className="text-on-surface">PA 10-Year Employment MVR Lookback:</strong> While personal auto insurers commonly stop rating/surcharging incidents older than 5 years, Pennsylvania PennDOT employment driving records can report up to <strong>10 years</strong> (and serious offenses such as DUI or vehicular felonies can remain on driving records permanently).
            </li>
            <li>
              <strong className="text-on-surface">PA Clean Slate &amp; Philadelphia FCRSS:</strong> PA Clean Slate seals qualifying non-convictions and older eligible misdemeanors; Philadelphia’s amended Fair Criminal Record Screening Standards Ordinance (effective <strong>Jan 6, 2026</strong>) applies a 4-year misdemeanor / 7-year felony lookback for covered hires. Still, national courier apps run automated Checkr MVR filters that frequently block applicants before human review.
            </li>
            <li>
              <strong className="text-on-surface">Actionable Path:</strong> Skip Checkr-gated courier apps completely, focus on zero-MVR remote AI/UX, retail/mystery audits, direct local gigs, and non-driving shifts—and you can always pull your free disclosure copy via the{' '}
              <a
                href="https://candidate.checkr.com"
                target="_blank"
                rel="noreferrer"
                className="text-primary font-bold underline"
              >
                Checkr Candidate Portal
              </a>{' '}
              to verify or dispute inaccurate/impermissible items under the federal FCRA.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};
