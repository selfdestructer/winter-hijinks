import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { IRS_MILEAGE_RATE_2026_H2, LEGACY_BENCHMARK_PER_MILE } from '../../utils/calculatorEngine';

export const DailyStackCalc: React.FC = () => {
  const {
    budget,
    dailyBlocks,
    setDailyBlocks,
    resetDailyBlocks,
    metrics,
  } = useApp();

  const [blockFilter, setBlockFilter] = useState<'all' | 'high-yield' | 'steady'>('all');
  const [costBasis, setCostBasis] = useState<'direct' | 'benchmark'>('direct');

  const updateBlock = (id: string, field: 'hours' | 'gross' | 'miles', val: number) => {
    setDailyBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: Math.max(0, val) } : b))
    );
  };

  const toggleBlockLogged = (id: string) => {
    setDailyBlocks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, logged: !b.logged } : b))
    );
  };

  const addCustomBlock = () => {
    const nextNum = String(dailyBlocks.length + 1).padStart(2, '0');
    setDailyBlocks((prev) => [
      ...prev,
      {
        id: 'blk-' + Date.now(),
        code: nextNum,
        timeRange: '18:00–19:00',
        period: 'Bonus',
        title: 'Custom Local / Remote Block',
        subtitle: 'Mystery shop, Craigslist setup, or evening UX test',
        tier: 'steady',
        icon: 'add_task',
        hours: 1.0,
        gross: 25,
        miles: 2,
        logged: false,
      },
    ]);
  };

  const removeBlock = (id: string) => {
    if (dailyBlocks.length <= 1) return;
    setDailyBlocks((prev) => prev.filter((b) => b.id !== id));
  };

  const activeDailyNet =
    costBasis === 'direct' ? metrics.dailyNetDirect : metrics.dailyNetBenchmark;
  const activeHourly =
    costBasis === 'direct' ? metrics.dailyHourlyNet : metrics.dailyHourlyBenchmark;

  return (
    <div className="flex flex-col gap-5">
      {/* Header Strip & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {(['all', 'high-yield', 'steady'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setBlockFilter(f)}
              className={`tactile-pill shrink-0 px-3.5 py-1.5 rounded-full font-label-md text-label-md uppercase ${
                blockFilter === f
                  ? 'bg-canyon-ink text-inverse-on-surface'
                  : 'bg-topo-parchment text-on-surface'
              }`}
            >
              {f === 'all' ? 'All Blocks' : f === 'high-yield' ? 'High Yield' : 'Steady'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-topo-parchment border-2 border-ink-border p-1">
            <button
              type="button"
              onClick={() => setCostBasis('direct')}
              className={`px-2.5 py-1 rounded-lg font-label-sm text-[11px] uppercase ${
                costBasis === 'direct'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant'
              }`}
            >
              Direct Fuel (${metrics.fuelPerMile.toFixed(3)}/mi)
            </button>
            <button
              type="button"
              onClick={() => setCostBasis('benchmark')}
              className={`px-2.5 py-1 rounded-lg font-label-sm text-[11px] uppercase ${
                costBasis === 'benchmark'
                  ? 'bg-canyon-ink text-inverse-on-surface'
                  : 'text-on-surface-variant'
              }`}
            >
              Full Benchmark (${LEGACY_BENCHMARK_PER_MILE.toFixed(2)}/mi)
            </button>
          </div>
          <button
            type="button"
            onClick={addCustomBlock}
            className="tactile-pill px-3 py-1.5 rounded-lg bg-secondary text-on-secondary font-label-sm text-label-sm uppercase inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[15px]">add</span>
            Add Block
          </button>
          <button
            type="button"
            onClick={resetDailyBlocks}
            className="tactile-pill px-3 py-1.5 rounded-lg bg-card-cream text-on-surface font-label-sm text-label-sm uppercase"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Daily Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tactile-parchment rounded-xl p-4">
        <div>
          <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
            Active Hours &amp; Miles
          </span>
          <div className="font-kpi-md text-kpi-md text-on-surface tabular-nums">
            {metrics.dailyHours.toFixed(2)} hr · {metrics.dailyMiles} mi
          </div>
          <div className="text-[11px] text-on-surface-variant tabular-nums">
            {metrics.canBreakEven
              ? `${metrics.workdaysToBreakEven.toFixed(1)} workdays/mo to cover floor`
              : 'Increase net > $0 to break even'}
          </div>
        </div>
        <div>
          <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
            Daily Net Cash Flow
          </span>
          <div
            className={`font-kpi-md text-kpi-md tabular-nums ${
              activeDailyNet >= 0 ? 'text-secondary' : 'text-tertiary'
            }`}
          >
            {activeDailyNet >= 0 ? '$' : '-$'}
            {Math.abs(activeDailyNet).toFixed(2)}
            <span className="text-xs font-bold text-on-surface-variant ml-1">
              (${activeHourly.toFixed(2)}/hr)
            </span>
          </div>
        </div>
        <div>
          <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
            Net After Ins Share
          </span>
          <div className="font-kpi-md text-kpi-md text-primary tabular-nums">
            ${metrics.dailyNetPostIns.toFixed(2)}
          </div>
          <div className="text-[11px] text-on-surface-variant">
            Allocating ${budget.insurance}/mo ÷ 20 workdays
          </div>
        </div>
        <div>
          <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
            IRS H2 Write-Off ($0.76/mi)
          </span>
          <div className="font-kpi-md text-kpi-md text-on-surface tabular-nums">
            ${(metrics.dailyMiles * IRS_MILEAGE_RATE_2026_H2).toFixed(2)}
          </div>
          <div className="text-[11px] text-on-surface-variant">
            vs. ${metrics.dailyDirectFuel.toFixed(2)} pump fuel
          </div>
        </div>
      </div>

      {/* Editable Tactile Block Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dailyBlocks
          .filter((b) => blockFilter === 'all' || b.tier === blockFilter)
          .map((block) => {
            const mileCost =
              block.miles *
              (costBasis === 'direct' ? metrics.fuelPerMile : LEGACY_BENCHMARK_PER_MILE);
            const net = block.gross - mileCost;
            const rate = block.hours > 0 ? net / block.hours : 0;

            return (
              <article
                key={block.id}
                className={`tactile-card rounded-xl p-4 flex flex-col gap-3 transition-colors ${
                  block.logged ? 'bg-secondary-container/20' : 'bg-card-cream'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-label-md text-label-md shrink-0 border border-ink-border ${
                        block.tier === 'high-yield'
                          ? 'bg-primary text-on-primary'
                          : 'bg-canyon-ink text-inverse-on-surface'
                      }`}
                    >
                      {block.code}
                    </span>
                    <div className="min-w-0">
                      <span className="font-label-sm text-label-sm uppercase text-primary">
                        {block.period} · {block.timeRange}
                      </span>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface truncate">
                        {block.title}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-full font-label-sm text-[10px] uppercase ${
                      block.tier === 'high-yield'
                        ? 'bg-secondary-container text-on-secondary-container'
                        : 'bg-surface-container-highest text-on-surface'
                    }`}
                  >
                    {block.tier === 'high-yield' ? 'High Yield' : 'Steady'}
                  </span>
                </div>

                <p className="text-xs text-on-surface-variant">{block.subtitle}</p>

                <div className="grid grid-cols-3 gap-2 bg-topo-parchment border border-ink-border/40 rounded-lg p-2.5">
                  <label className="flex flex-col gap-1">
                    <span className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                      Hours
                    </span>
                    <input
                      type="number"
                      step="0.25"
                      min="0"
                      value={block.hours}
                      onChange={(e) =>
                        updateBlock(block.id, 'hours', Number(e.target.value) || 0)
                      }
                      className="w-full rounded border border-ink-border bg-card-cream px-2 py-1 text-sm font-black tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                      Gross ($)
                    </span>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={block.gross}
                      onChange={(e) =>
                        updateBlock(block.id, 'gross', Number(e.target.value) || 0)
                      }
                      className="w-full rounded border border-ink-border bg-card-cream px-2 py-1 text-sm font-black tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                      Miles
                    </span>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={block.miles}
                      onChange={(e) =>
                        updateBlock(block.id, 'miles', Number(e.target.value) || 0)
                      }
                      className="w-full rounded border border-ink-border bg-card-cream px-2 py-1 text-sm font-black tabular-nums"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="text-xs font-bold tabular-nums">
                    Net: <span className="text-secondary">${net.toFixed(2)}</span> ·{' '}
                    <span className="text-primary">${rate.toFixed(2)}/hr</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {dailyBlocks.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeBlock(block.id)}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-tertiary"
                        title="Remove block"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleBlockLogged(block.id)}
                      className={`tactile-pill px-3 py-1 rounded-lg font-label-sm text-label-sm uppercase flex items-center gap-1 ${
                        block.logged
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-topo-parchment text-on-surface'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        check_circle
                      </span>
                      <span>{block.logged ? 'Logged' : 'Log'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
      </div>
    </div>
  );
};
