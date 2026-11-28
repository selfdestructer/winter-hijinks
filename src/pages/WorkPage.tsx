import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PAY_BANDS_2026, PLATFORM_MATRIX, SKIP_IN_2026 } from '../data/platforms';
import type { PlatformEntry } from '../data/types';

const CATEGORIES: ('All' | PlatformEntry['category'])[] = [
  'All',
  'Zero-Mile Remote',
  'Anchor Shift',
  'Direct Local',
  'Skilled Local',
  'Field Inspection',
  'Retail Audits',
  'Mystery & Compliance',
];

export const WorkPage: React.FC = () => {
  const [selectedCat, setSelectedCat] = useState<'All' | PlatformEntry['category']>('All');
  const [frictionFilter, setFrictionFilter] = useState<'All' | 'Very Low' | 'Low' | 'Medium'>('All');
  const [zeroMvrOnly, setZeroMvrOnly] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLATFORM_MATRIX.filter((p) => {
      const matchCat = selectedCat === 'All' || p.category === selectedCat;
      const matchFric =
        frictionFilter === 'All' ||
        (frictionFilter === 'Very Low' && p.friction === 'Very Low') ||
        (frictionFilter === 'Low' &&
          (p.friction === 'Very Low' || p.friction === 'Low')) ||
        (frictionFilter === 'Medium' &&
          (p.friction === 'Low–Med' || p.friction === 'Medium'));
      const matchMvr = !zeroMvrOnly || p.mvrStatus === 'Zero MVR';
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.workType.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchFric && matchMvr && matchQ;
    });
  }, [selectedCat, frictionFilter, zeroMvrOnly, query]);

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <section className="space-y-2">
        <span className="font-label-sm text-label-sm uppercase text-primary">
          2026 Nomadic Work Arsenal · Non-Courier &amp; Zero-Mile Stack
        </span>
        <h2 className="font-headline-lg-mobile sm:font-headline-lg text-headline-lg-mobile sm:text-headline-lg text-on-surface">
          Complete Road-Trip Platform Directory
        </h2>
        <p className="text-body-sm text-on-surface-variant max-w-3xl">
          Every verified non-courier work stream from the 2026–2027 research—from $0-gas remote AI/UX evaluation and on-foot store/dining audits to high-yield anchor shifts, property inspections, and direct local gigs.
        </p>
      </section>

      {/* 2026 Gross Hourly Pay Range Chart */}
      <section className="tactile-card rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Pay vs. Friction Curve
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              2026 Gross Hourly Earning Ceilings by Category ($/hr)
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-topo-parchment border border-ink-border font-label-sm text-[11px] uppercase">
            High Ceiling Shown · Hover for Range
          </span>
        </div>

        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={PAY_BANDS_2026}
              layout="vertical"
              margin={{ top: 6, right: 24, left: 20, bottom: 6 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#d6cbb8" />
              <XAxis
                type="number"
                domain={[0, 70]}
                tick={{ fontSize: 11, fill: '#1d1c16' }}
                tickFormatter={(v) => `$${v}`}
              />
              <YAxis
                type="category"
                dataKey="category"
                width={145}
                tick={{ fontSize: 11, fontWeight: 700, fill: '#1d1c16' }}
              />
              <Tooltip
                formatter={(_value: number, _name: string, props: { payload?: typeof PAY_BANDS_2026[number] }) => {
                  const row = props.payload;
                  return row ? [`$${row.low}–$${row.high}/hr (${row.detail})`, '2026 Band'] : '';
                }}
              />
              <Bar dataKey="high" radius={[0, 6, 6, 0]} stroke="#1c1917" strokeWidth={1.5}>
                {PAY_BANDS_2026.map((item, i) => (
                  <Cell
                    key={item.category}
                    fill={
                      i === 0
                        ? '#8a7268'
                        : i === 1
                        ? '#bd5621'
                        : i === 2
                        ? '#9d3e07'
                        : i === 3
                        ? '#3a684d'
                        : i === 4
                        ? '#161412'
                        : '#214f36'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="tactile-parchment rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`tactile-pill shrink-0 px-3 py-1.5 rounded-full font-label-sm text-[11px] uppercase ${
                selectedCat === cat
                  ? 'bg-canyon-ink text-inverse-on-surface'
                  : 'bg-card-cream text-on-surface'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-2 border-t border-ink-border/20">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search platform, Prolific VPN rule, Elite Vuer, PayPal, Craigslist..."
            className="flex-1 rounded-xl border-2 border-ink-border bg-card-cream px-3.5 py-2 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
          />

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={frictionFilter}
              onChange={(e) => setFrictionFilter(e.target.value as typeof frictionFilter)}
              className="rounded-xl border-2 border-ink-border bg-card-cream px-3 py-2 text-xs font-bold"
            >
              <option value="All">All Roaming Friction</option>
              <option value="Very Low">Very Low Only</option>
              <option value="Low">Low or Very Low</option>
              <option value="Medium">Low–Med / Medium</option>
            </select>

            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-ink-border bg-card-cream text-xs font-extrabold cursor-pointer">
              <input
                type="checkbox"
                checked={zeroMvrOnly}
                onChange={(e) => setZeroMvrOnly(e.target.checked)}
                className="accent-secondary w-4 h-4"
              />
              Zero-MVR Only
            </label>
          </div>
        </div>
      </section>

      {/* Platform Cards Grid (Mobile-First & Scannable) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full tactile-card rounded-xl p-8 text-center text-sm text-on-surface-variant">
            No platforms matched that filter. Clear the search or select <strong>All</strong>.
          </div>
        ) : (
          filtered.map((p) => (
            <article key={p.id} className="tactile-card rounded-xl p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-label-sm text-[10px] uppercase text-primary">
                      {p.category}
                    </span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      {p.name}
                    </h3>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        p.friction === 'Very Low'
                          ? 'bg-secondary-container text-on-secondary-container'
                          : p.friction === 'Low'
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'bg-surface-container-highest text-on-surface'
                      }`}
                    >
                      {p.friction} Friction
                    </span>
                    <span className="px-2 py-0.5 rounded bg-topo-parchment border border-ink-border/40 text-[10px] font-bold">
                      {p.mvrStatus}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-topo-parchment rounded-lg p-2.5 text-xs">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-on-surface-variant">
                      Typical 2026 Pay
                    </div>
                    <div className="font-extrabold text-secondary mt-0.5">{p.typicalPay}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-on-surface-variant">
                      Payout Speed
                    </div>
                    <div className="font-bold text-on-surface mt-0.5">{p.payoutSpeed}</div>
                  </div>
                </div>

                <p className="text-xs text-on-surface font-medium">{p.workType}</p>
                <p className="text-xs text-on-surface-variant leading-relaxed">{p.notes}</p>
              </div>

              <div className="pt-2.5 border-t border-outline-variant/60 flex items-start gap-1.5 text-xs text-secondary font-semibold">
                <span className="material-symbols-outlined text-[16px] shrink-0">pets</span>
                <span>{p.pupFriendlyNote}</span>
              </div>
            </article>
          ))
        )}
      </section>

      {/* What to Skip in 2026 Warning Strip */}
      <section className="tactile-ink rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-tertiary-fixed-dim text-[22px]">
            block
          </span>
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary-fixed-dim">
              Save Your Fuel, Time &amp; Sanity
            </span>
            <h3 className="font-headline-md text-headline-md text-inverse-on-surface">
              What to Skip in Late 2026
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SKIP_IN_2026.map((item) => (
            <div
              key={item.name}
              className="rounded-xl bg-inverse-surface border border-outline/40 p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-sm text-inverse-on-surface">
                  {item.name}
                </span>
                <span className="px-2 py-0.5 rounded bg-tertiary text-on-tertiary font-mono text-[10px] font-bold">
                  {item.tag}
                </span>
              </div>
              <p className="text-xs text-inverse-on-surface/80 leading-relaxed">
                {item.reason}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
