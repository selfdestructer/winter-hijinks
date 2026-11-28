import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ALL_SOURCES, type SourceEntry } from '../data/sources';

const SOURCE_CATEGORIES: ('All' | SourceEntry['category'])[] = [
  'All',
  'Platforms & Pay',
  'Lodging & Events',
  'Taxes & Mileage',
  'Insurance & Screening',
  'Tools & Fuel',
];

export const SourcesPage: React.FC = () => {
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'All' | SourceEntry['category']>('All');
  const [showAll, setShowAll] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string>('');

  // Auto-expand and scroll to #src-N when linked from inline citations
  useEffect(() => {
    if (!location.hash) return;
    const targetId = location.hash.replace('#', '');
    if (targetId.startsWith('src-')) {
      setShowAll(true);
      setCat('All');
      setQuery('');
      setHighlightedId(targetId);
      const t = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 120);
      return () => window.clearTimeout(t);
    }
  }, [location.hash]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_SOURCES.filter((s) => {
      const matchCat = cat === 'All' || s.category === cat;
      const matchQ =
        !q ||
        s.url.toLowerCase().includes(q) ||
        String(s.num) === q ||
        `[${s.num}]` === q;
      return matchCat && matchQ;
    });
  }, [query, cat]);

  const visible = query || cat !== 'All' || showAll ? filtered : filtered.slice(0, 36);

  return (
    <div className="flex flex-col gap-6">
      <section className="space-y-2">
        <span className="font-label-sm text-label-sm uppercase text-primary">
          Verified Deep Research Citations · Complete Directory
        </span>
        <h2 className="font-headline-lg-mobile sm:font-headline-lg text-headline-lg-mobile sm:text-headline-lg text-on-surface">
          All {ALL_SOURCES.length} Playbook Sources
        </h2>
        <p className="text-body-sm text-on-surface-variant max-w-3xl">
          Every external reference from the 24-page Winter Snowbird Gig Playbook (V2), including IRS mileage &amp; 1099 notices, Tax Foundation state data, AAA/EIA late-Nov 2026 gas averages, 2027 Arizona/Texas event calendars, and platform pay tests.
        </p>
      </section>

      {/* Filter & Search Panel */}
      <section className="tactile-parchment rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {SOURCE_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`tactile-pill shrink-0 px-3 py-1.5 rounded-full font-label-sm text-[11px] uppercase ${
                cat === c
                  ? 'bg-canyon-ink text-inverse-on-surface'
                  : 'bg-card-cream text-on-surface'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-2 border-t border-ink-border/20">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by domain, keyword, or citation # (e.g., irs.gov, starlink, 139)..."
            className="flex-1 rounded-xl border-2 border-ink-border bg-card-cream px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="tactile-pill px-4 py-2 rounded-xl bg-canyon-ink text-primary-fixed-dim font-label-sm text-label-sm uppercase whitespace-nowrap"
          >
            {showAll ? 'Show Compact Top 36' : `Expand All ${ALL_SOURCES.length} Sources`}
          </button>
        </div>

        <div className="text-xs font-bold text-on-surface-variant flex items-center justify-between">
          <span>
            Showing {visible.length} of {filtered.length} matching sources
          </span>
          <span>Links open safely in a new tab</span>
        </div>
      </section>

      {/* Indexed Sources Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {visible.length === 0 ? (
          <div className="col-span-full tactile-card rounded-xl p-8 text-center text-sm text-on-surface-variant">
            No sources matched "{query}".
          </div>
        ) : (
          visible.map((item) => {
            const isUrl = item.url.startsWith('http');
            const isHighlighted = highlightedId === `src-${item.num}`;
            return (
              <div
                key={item.num}
                id={`src-${item.num}`}
                className={`rounded-xl border-2 border-ink-border p-3 flex items-start gap-2.5 text-xs transition-all ${
                  isHighlighted
                    ? 'bg-primary-fixed shadow-tactile-ochre ring-2 ring-primary'
                    : 'bg-card-cream'
                }`}
              >
                <span className="px-2 py-0.5 rounded bg-canyon-ink text-primary-fixed-dim font-mono font-bold tabular-nums shrink-0">
                  [{item.num}]
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  {isUrl ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:text-on-surface font-bold hover:underline break-all"
                    >
                      {item.url}
                    </a>
                  ) : (
                    <span className="font-bold text-on-surface">{item.url}</span>
                  )}
                  <div className="text-[10px] font-bold uppercase text-on-surface-variant">
                    {item.category}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
};
