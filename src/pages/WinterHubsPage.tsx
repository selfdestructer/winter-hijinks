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
import { CorridorMap } from '../components/CorridorMap';
import { AAA_GAS_NOV_2026, CORRIDOR_STOPS } from '../data/corridorStops';
import { useApp } from '../context/AppContext';
import { usePageImages } from '../utils/pageImages';

type SortKey = 'order' | 'gas' | 'temp' | 'demand' | 'pup';

const MEGA_EVENTS_2027 = [
  {
    dates: 'Jan 7 & Jan 14, 2027',
    title: 'RodeoHouston Lineup & Tickets',
    hub: 'Houston, TX (0% Tax · $3.20/gal)',
    impact: 'Major Gulf Coast hospitality, venue & local event surge',
    accent: 'bg-secondary text-on-secondary',
  },
  {
    dates: 'Jan 13 – Feb 15, 2027',
    title: 'Tucson Gem, Mineral & Fossil Showcase',
    hub: 'Tucson, AZ (Peak Jan 27–Feb 14)',
    impact: '50+ venues · 4,000+ vendors · 65,000+ visitors · $131M impact (JOGS Jan 27–Feb 7, G&LW Jan 28–Feb 6, GJX Jan 30–Feb 4)',
    accent: 'bg-primary text-on-primary',
  },
  {
    dates: 'Jan 23 – Jan 31, 2027',
    title: 'Barrett-Jackson Scottsdale (9 Live Days)',
    hub: 'Phoenix / Scottsdale, AZ',
    impact: 'Expanded 9-day collector car auction — high hospitality & setup staffing volume',
    accent: 'bg-canyon-ink text-inverse-on-surface',
  },
  {
    dates: 'Feb 8 – Feb 14, 2027',
    title: 'WM Phoenix Open & Birds Nest Concerts',
    hub: 'Scottsdale, AZ (Concerts Feb 10–13)',
    impact: 'Culminates Super Bowl Sunday / Valentine’s Day — massive Qwick / Instawork / event surge',
    accent: 'bg-primary-container text-on-primary-container',
  },
  {
    dates: 'Feb 11 – Feb 21, 2027',
    title: 'Scottsdale Arabian Horse Show',
    hub: 'Scottsdale, AZ',
    impact: '~300,000 attendees — continuous venue, catering & Craigslist crew demand',
    accent: 'bg-secondary text-on-secondary',
  },
  {
    dates: 'Feb 21, 2027',
    title: '2027 NBA All-Star Game in Phoenix',
    hub: 'Downtown Phoenix, AZ',
    impact: '~$400M projected economic impact — peak February weekend rates',
    accent: 'bg-tertiary text-on-tertiary',
  },
  {
    dates: 'Opens Feb 19, 2027',
    title: 'Cactus League Spring Training (10 Ballparks)',
    hub: 'Phoenix Valley, AZ',
    impact: 'Verify MLB CBA labor status after Dec 1, 2026 expiration before anchoring solely around baseball',
    accent: 'bg-topo-parchment text-on-surface',
  },
];

export const WinterHubsPage: React.FC = () => {
  const { activeStop, setActiveStopIndex, crew } = useApp();
  const pageImages = usePageImages();
  const [sortBy, setSortBy] = useState<SortKey>('order');
  const [taxFilter, setTaxFilter] = useState<'All' | '0% Wage Tax' | 'Buffer State' | '1-Day Trigger'>('All');

  const sortedStops = useMemo(() => {
    const filtered = CORRIDOR_STOPS.filter(
      (s) => taxFilter === 'All' || s.taxTier === taxFilter
    );
    return [...filtered].sort((a, b) => {
      if (sortBy === 'gas') return a.gasPriceNov2026 - b.gasPriceNov2026;
      if (sortBy === 'temp') return b.winterTempF - a.winterTempF;
      if (sortBy === 'demand') return b.shiftDemandScore - a.shiftDemandScore;
      if (sortBy === 'pup') return b.pupRating - a.pupRating;
      return a.order - b.order;
    });
  }, [sortBy, taxFilter]);

  return (
    <div className="flex flex-col gap-8">
      {/* Section Header */}
      <section className="flex flex-col gap-2">
        <span className="font-label-sm text-label-sm uppercase text-primary">
          Corridor Reconnaissance · Bucks County, PA → American Southwest
        </span>
        <h2 className="font-headline-lg-mobile sm:font-headline-lg text-headline-lg-mobile sm:text-headline-lg text-on-surface">
          Interactive Route Map &amp; Best Winter Hubs (2026–2027)
        </h2>
        <p className="text-body-sm text-on-surface-variant max-w-3xl">
          Click any waypoint or press <strong className="text-on-surface">Drive South</strong> to
          watch winter snow in Pennsylvania clear into sunny 64–72°F southern hubs—comparing
          state tax rules, late-Nov 2026 AAA gas prices, lodging arbitrage, 2027 mega-events,
          and comfort for {crew.pupOneName} &amp; {crew.pupTwoName}.
        </p>
      </section>

      {/* Interactive Leaflet Map */}
      <CorridorMap />

      {/* Active Stop Field Dossier */}
      <section className="tactile-card rounded-2xl overflow-hidden">
        <div className="bg-topo-parchment border-b-2 border-ink-border px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-primary text-on-primary border border-ink-border font-label-md flex items-center justify-center">
              0{activeStop.order + 1}
            </span>
            <div>
              <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                Selected Waypoint Dossier · {activeStop.role}
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface">
                {activeStop.name}
              </h3>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-canyon-ink text-primary-fixed-dim font-label-sm text-label-sm uppercase">
            {activeStop.recommendedStay}
          </span>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-surface-container-low border border-ink-border p-4 space-y-2">
            <div className="flex items-center gap-1.5 font-label-sm uppercase text-primary">
              <span className="material-symbols-outlined text-[16px]">gavel</span>
              Tax &amp; Fuel Reality
            </div>
            <div className="flex items-center gap-2">
              <span className="font-kpi-md text-kpi-md tabular-nums">
                ${activeStop.gasPriceNov2026.toFixed(2)}/gal
              </span>
              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-extrabold uppercase">
                {activeStop.taxTier}
              </span>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {activeStop.taxRuleDetail}
            </p>
            <div className="pt-1 text-xs font-bold text-on-surface">
              Lodging: <span className="font-normal text-on-surface-variant">{activeStop.lodgingSummary}</span>
            </div>
          </div>

          <div className="rounded-xl bg-secondary-container/25 border border-ink-border p-4 space-y-2">
            <div className="flex items-center gap-1.5 font-label-sm uppercase text-secondary">
              <span className="material-symbols-outlined text-[16px]">pets</span>
              {crew.pupOneName} &amp; {crew.pupTwoName} Notes ({activeStop.pupRating}/10)
            </div>
            <div className="font-kpi-md text-kpi-md text-on-surface">
              {activeStop.winterTempF}°F · {activeStop.weatherLabel}
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              {activeStop.pupNotes}
            </p>
            <div className="pt-1 text-xs font-serif italic text-on-surface">
              35mm Shot Cue: “{activeStop.photoPromptNote}”
            </div>
          </div>

          <div className="rounded-xl bg-primary-fixed/30 border border-ink-border p-4 space-y-2">
            <div className="flex items-center gap-1.5 font-label-sm uppercase text-on-primary-fixed-variant">
              <span className="material-symbols-outlined text-[16px]">event</span>
              Key Events &amp; Family Checkpoint
            </div>
            <ul className="space-y-1.5 text-xs text-on-surface">
              {activeStop.events.map((ev) => (
                <li key={ev} className="flex items-start gap-1.5">
                  <span className="text-primary font-black">•</span>
                  <span>{ev}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 pt-2 border-t border-ink-border/20 text-xs text-on-surface-variant">
              <strong className="text-on-surface">Family Ping:</strong> {activeStop.familyCheckpointNote}
            </div>
          </div>
        </div>
      </section>

      {/* Sortable & Filterable Destination Comparator */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Side-by-Side Comparison
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              All Winter Corridor Hubs Ranked
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['All', '0% Wage Tax', 'Buffer State', '1-Day Trigger'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTaxFilter(t)}
                className={`tactile-pill px-3 py-1 rounded-full font-label-sm text-[11px] uppercase ${
                  taxFilter === t
                    ? 'bg-canyon-ink text-inverse-on-surface'
                    : 'bg-topo-parchment text-on-surface'
                }`}
              >
                {t}
              </button>
            ))}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort winter hubs"
              className="rounded-xl border-2 border-ink-border bg-card-cream px-3 py-1.5 text-xs font-extrabold text-on-surface"
            >
              <option value="order">Sort: Route Order (North → South)</option>
              <option value="gas">Sort: Lowest Gas Price</option>
              <option value="temp">Sort: Warmest Winter High</option>
              <option value="demand">Sort: Highest Work Demand</option>
              <option value="pup">Sort: Best Pup Comfort</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedStops.map((stop) => {
            const isSelected = stop.id === activeStop.id;
            return (
              <article
                key={stop.id}
                onClick={() => setActiveStopIndex(stop.order)}
                className={`cursor-pointer rounded-xl p-4 flex flex-col justify-between gap-3 transition-all ${
                  isSelected
                    ? 'bg-primary-fixed/40 border-2 border-ink-border shadow-tactile-ochre'
                    : 'tactile-card hover:-translate-y-0.5'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-label-sm text-[10px] uppercase text-primary">
                        {stop.role} · {stop.milesFromStart.toLocaleString()} mi
                      </span>
                      <h4 className="font-headline-sm text-headline-sm text-on-surface">
                        {stop.name}
                      </h4>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        stop.taxTier === '0% Wage Tax'
                          ? 'bg-secondary-container text-on-secondary-container'
                          : stop.taxTier === 'Buffer State'
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'bg-tertiary-fixed text-on-tertiary-fixed'
                      }`}
                    >
                      {stop.taxTier}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 bg-topo-parchment rounded-lg p-2 text-center border border-ink-border/30">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-on-surface-variant">
                        Temp
                      </div>
                      <div className="text-sm font-black tabular-nums">{stop.winterTempF}°F</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-on-surface-variant">
                        Gas
                      </div>
                      <div className="text-sm font-black tabular-nums">
                        ${stop.gasPriceNov2026.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-on-surface-variant">
                        Work / Pup
                      </div>
                      <div className="text-sm font-black tabular-nums">
                        {stop.shiftDemandScore} / {stop.pupRating}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {stop.lodgingSummary}
                  </p>
                </div>

                <div className="pt-2 border-t border-outline-variant/60 flex items-center justify-between text-[11px] font-bold">
                  <span className="text-on-surface truncate">{stop.recommendedStay}</span>
                  <span className="text-primary shrink-0">View on Map →</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Jan-Feb 2027 Mega-Event Timeline + AAA Gas Prices Bar Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 tactile-card rounded-2xl p-5 space-y-4">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Winter 2027 Southern Demand Waves
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Jan–Feb 2027 Mega-Event Calendar
            </h3>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Aligning multi-week hubs with these showcases drives fast booking and surge pay across JobStack, Instawork, Qwick, and Craigslist.
            </p>
          </div>

          <div className="space-y-3">
            {MEGA_EVENTS_2027.map((ev) => (
              <div
                key={ev.title}
                className="rounded-xl bg-topo-parchment border-2 border-ink-border p-3.5 flex flex-col sm:flex-row sm:items-start gap-3"
              >
                <span
                  className={`shrink-0 px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold ${ev.accent}`}
                >
                  {ev.dates}
                </span>
                <div className="space-y-0.5">
                  <div className="font-extrabold text-sm text-on-surface">{ev.title}</div>
                  <div className="text-xs font-bold text-primary">{ev.hub}</div>
                  <p className="text-xs text-on-surface-variant">{ev.impact}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="tactile-card rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                Late-Nov 2026 AAA Regular Gas
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Regional Corridor Pump Spread ($/gal)
              </h3>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={AAA_GAS_NOV_2026} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d6cbb8" />
                  <XAxis dataKey="state" tick={{ fontSize: 11, fontWeight: 700, fill: '#1d1c16' }} />
                  <YAxis domain={[0, 6]} tick={{ fontSize: 11, fill: '#1d1c16' }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v: number) => `$${v.toFixed(2)}/gal`} />
                  <Bar dataKey="price" radius={[6, 6, 0, 0]} stroke="#1c1917" strokeWidth={1.5}>
                    {AAA_GAS_NOV_2026.map((entry) => (
                      <Cell
                        key={entry.state}
                        fill={
                          entry.tier === 'low'
                            ? '#3a684d'
                            : entry.tier === 'avg'
                            ? '#9d3e07'
                            : entry.tier === 'high'
                            ? '#bd5621'
                            : '#a73131'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-on-surface-variant">
              Source: AAA &amp; EIA late-Nov 2026 data (US avg $3.58–$3.59/gal; NC $3.05, TX $3.20, GA $3.25 vs. NV $4.80 &amp; CA $5.51).
            </p>
          </div>

          <div className="tactile-card rounded-2xl overflow-hidden">
            <img
              src={pageImages.winterHubsBanner}
              alt="Sonoran desert highway stretching toward saguaro cacti and sunlit mesas at golden hour"
              className="w-full h-44 object-cover border-b-2 border-ink-border"
            />
            <div className="p-4 bg-topo-parchment space-y-1">
              <div className="font-mono text-[10px] font-bold text-primary uppercase">
                TUCSON → QUARTZSITE DESERT STRETCH
              </div>
              <p className="font-serif text-sm text-on-surface">
                “Batch Arizona into one 5–8 week stretch: work the Tucson Gem Show &amp; Phoenix super-events, then decompress on $180-season BLM desert land.”
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
