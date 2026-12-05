import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { LegendDot, NumberInputField, SliderField } from './CalcControls';

export const SurvivalFirewallCalc: React.FC = () => {
  const {
    budget,
    updateBudgetField,
    includePupsInCore,
    setIncludePupsInCore,
    crew,
    metrics,
  } = useApp();

  const [activePreset, setActivePreset] = useState<string>(() => {
    if (budget.lodging === 0) return 'tumbling';
    if (budget.lodging === 30) return 'blm';
    if (budget.lodging === 150) return 'housesit';
    if (budget.lodging >= 1000) return 'motel';
    return 'custom';
  });

  const applyPreset = (key: string) => {
    setActivePreset(key);
    if (key === 'tumbling') {
      updateBudgetField('lodging', 0);
      updateBudgetField('transitMiles', 350);
      updateBudgetField('localMiles', 250);
      updateBudgetField('food', 250);
    } else if (key === 'housesit') {
      updateBudgetField('lodging', 150);
      updateBudgetField('transitMiles', 300);
      updateBudgetField('localMiles', 250);
      updateBudgetField('food', 250);
    } else if (key === 'blm') {
      updateBudgetField('lodging', 30);
      updateBudgetField('transitMiles', 400);
      updateBudgetField('localMiles', 300);
      updateBudgetField('food', 260);
    } else if (key === 'motel') {
      updateBudgetField('lodging', 1150);
      updateBudgetField('transitMiles', 500);
      updateBudgetField('localMiles', 400);
      updateBudgetField('food', 285);
    }
  };

  const donutData = useMemo(
    () => [
      {
        name: 'Driving (Gas+Ins+Maint)',
        value: Math.round(metrics.monthlyFuel + budget.insurance + budget.maintReserve),
        color: '#9d3e07',
      },
      { name: 'Solo Groceries', value: budget.food, color: '#3a684d' },
      ...(includePupsInCore
        ? [{ name: 'Two Pups Care', value: metrics.pupMonthlyTotal, color: '#bd5621' }]
        : []),
      {
        name: 'Phone/Laundry/Lodg',
        value: budget.phoneData + budget.laundry + budget.lodging,
        color: '#57423a',
      },
      {
        name: 'Capped Pump & Fun',
        value: Math.round(metrics.totalFunAndImpulse),
        color: '#a73131',
      },
      {
        name: 'Cash Surplus',
        value: Math.max(0, Math.round(metrics.netAfterPersonal)),
        color: '#161412',
      },
    ],
    [metrics, budget, includePupsInCore]
  );

  const scenarioBarData = useMemo(() => {
    const baseFixed =
      budget.insurance +
      budget.maintReserve +
      budget.food +
      budget.phoneData +
      budget.laundry +
      (includePupsInCore ? metrics.pupMonthlyTotal : 0);

    return [
      {
        name: 'A: Micro+Motel',
        surplus: Math.round(650 - (1150 + 750 * metrics.fuelPerMile + baseFixed)),
      },
      {
        name: 'B: Stack+Motel',
        surplus: Math.round(3900 - (1150 + 900 * metrics.fuelPerMile + baseFixed)),
      },
      {
        name: 'C: Sit+Stack',
        surplus: Math.round(2400 - (150 + 600 * metrics.fuelPerMile + baseFixed)),
      },
      {
        name: 'D: Your Live Plan',
        surplus: Math.round(metrics.freedomMargin),
      },
    ];
  }, [budget, includePupsInCore, metrics]);

  // Normalized 5-segment horizontal dollar allocation (always sums cleanly to 100%)
  const distSegments = useMemo(() => {
    const fuelIns = metrics.monthlyFuel + budget.insurance + budget.maintReserve;
    const living = budget.food + budget.phoneData + budget.laundry + budget.lodging;
    const pup = includePupsInCore ? metrics.pupMonthlyTotal : 0;
    const fun = metrics.totalFunAndImpulse;
    const totalOutflow = fuelIns + living + pup + fun;
    const surplus = Math.max(0, budget.income - totalOutflow);
    const denom = Math.max(1, totalOutflow + surplus);

    const fuelInsPct = Math.round((fuelIns / denom) * 100);
    const livingPct = Math.round((living / denom) * 100);
    const pupPct = includePupsInCore ? Math.round((pup / denom) * 100) : 0;
    const funPct = Math.round((fun / denom) * 100);
    const surplusPct = Math.max(0, 100 - fuelInsPct - livingPct - pupPct - funPct);
    const isDeficit = totalOutflow > budget.income;

    return { fuelInsPct, livingPct, pupPct, funPct, surplusPct, isDeficit, totalOutflow };
  }, [budget, metrics, includePupsInCore]);

  // Real 12-week trajectory scaling
  const maxAbsTrajectory = useMemo(
    () =>
      Math.max(
        100,
        ...metrics.weeklyTrajectory.map((p) => Math.abs(p.cumulativeReserve))
      ),
    [metrics.weeklyTrajectory]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Column: Sliders & Presets */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
              Road Lodging Preset
            </span>
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {activePreset} mode
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-topo-parchment p-1.5 rounded-xl border-2 border-ink-border">
            {[
              { id: 'tumbling', label: 'Car/Camp ($0)' },
              { id: 'housesit', label: 'House-Sit ($150)' },
              { id: 'blm', label: 'BLM LTVA ($30/m)' },
              { id: 'motel', label: 'Motel ($1,150)' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`py-2 px-2 rounded-lg font-label-sm text-[10px] uppercase transition-all truncate ${
                  activePreset === p.id
                    ? 'bg-canyon-ink text-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </section>

        {/* Bucket A: Cashflow & Core Road Survival */}
        <section className="tactile-card rounded-xl p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm uppercase">
                <span className="material-symbols-outlined text-[13px]">
                  account_balance_wallet
                </span>
                Bucket A · Core Survival
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mt-1">
                Winter Hijinks Cashflow Engine
              </h3>
            </div>
            <span className="px-2 py-1 rounded-lg bg-topo-parchment border border-ink-border font-mono text-xs font-bold tabular-nums">
              ${metrics.fuelPerMile.toFixed(3)}/mi
            </span>
          </div>

          <SliderField
            label="Monthly Non-Courier Income"
            valueText={`$${budget.income.toLocaleString()}`}
            min={400}
            max={6500}
            step={50}
            value={budget.income}
            onChange={(v) => updateBudgetField('income', v)}
          />

          <div className="grid grid-cols-2 gap-3 items-end">
            <SliderField
              label="Vehicle MPG"
              valueText={`${budget.mpg} mpg`}
              min={15}
              max={55}
              step={1}
              value={budget.mpg}
              onChange={(v) => updateBudgetField('mpg', v)}
            />
            <NumberInputField
              label="Fuel Price ($/gal)"
              value={budget.gasPrice}
              onChange={(v) => updateBudgetField('gasPrice', v)}
              prefix="$"
              suffix="/gal"
              min={0.5}
              max={12}
              step={0.01}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <SliderField
              label="Transit Miles/Mo"
              valueText={`${budget.transitMiles} mi`}
              min={0}
              max={2000}
              step={25}
              value={budget.transitMiles}
              onChange={(v) => updateBudgetField('transitMiles', v)}
            />
            <SliderField
              label="Local Gig Miles/Mo"
              valueText={`${budget.localMiles} mi`}
              min={0}
              max={1500}
              step={25}
              value={budget.localMiles}
              onChange={(v) => updateBudgetField('localMiles', v)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-outline-variant/60">
            <SliderField
              label="Auto Insurance ($/mo)"
              valueText={`$${budget.insurance}`}
              min={0}
              max={350}
              step={5}
              value={budget.insurance}
              onChange={(v) => updateBudgetField('insurance', v)}
            />
            <SliderField
              label="Solo Food & DIY Coffee"
              valueText={`$${budget.food}`}
              min={100}
              max={600}
              step={5}
              value={budget.food}
              onChange={(v) => updateBudgetField('food', v)}
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <SliderField
              label="Lodging"
              valueText={`$${budget.lodging}`}
              min={0}
              max={1800}
              step={10}
              value={budget.lodging}
              onChange={(v) => {
                setActivePreset('custom');
                updateBudgetField('lodging', v);
              }}
            />
            <SliderField
              label="Phone/Data"
              valueText={`$${budget.phoneData}`}
              min={0}
              max={200}
              step={5}
              value={budget.phoneData}
              onChange={(v) => updateBudgetField('phoneData', v)}
            />
            <SliderField
              label="Laundry"
              valueText={`$${budget.laundry}`}
              min={0}
              max={150}
              step={5}
              value={budget.laundry}
              onChange={(v) => updateBudgetField('laundry', v)}
            />
          </div>

          <SliderField
            label="Optional Maintenance Reserve (Oil/Tires)"
            valueText={`$${budget.maintReserve}/mo`}
            min={0}
            max={250}
            step={10}
            value={budget.maintReserve}
            onChange={(v) => updateBudgetField('maintReserve', v)}
          />

          {/* Dedicated Two-Pups Budget Sub-Panel */}
          <div className="rounded-xl bg-topo-parchment border-2 border-ink-border p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[18px]">
                  pets
                </span>
                <span className="font-label-md text-label-md uppercase text-on-surface">
                  {crew.pupOneName} &amp; {crew.pupTwoName} Care (${metrics.pupMonthlyTotal}/mo)
                </span>
              </div>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-bold">
                <input
                  type="checkbox"
                  checked={includePupsInCore}
                  onChange={(e) => setIncludePupsInCore(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
                Include
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <SliderField
                label="Kibble/Treats"
                valueText={`$${budget.pupFoodTreats}`}
                min={0}
                max={250}
                step={5}
                value={budget.pupFoodTreats}
                onChange={(v) => updateBudgetField('pupFoodTreats', v)}
                tone="sage"
              />
              <SliderField
                label="Vet/Prevent"
                valueText={`$${budget.pupVetReserve}`}
                min={0}
                max={200}
                step={5}
                value={budget.pupVetReserve}
                onChange={(v) => updateBudgetField('pupVetReserve', v)}
                tone="sage"
              />
              <SliderField
                label="Gear/Sitter"
                valueText={`$${budget.pupGearCare}`}
                min={0}
                max={200}
                step={5}
                value={budget.pupGearCare}
                onChange={(v) => updateBudgetField('pupGearCare', v)}
                tone="sage"
              />
            </div>
          </div>
        </section>

        {/* Bucket B: Pump Impulse Firewall Card */}
        <section className="tactile-card rounded-xl p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm uppercase">
                <span className="material-symbols-outlined text-[13px]">shield</span>
                Bucket B · Leak Prevention
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mt-1">
                Pump Impulse Firewall &amp; Fun Log
              </h3>
            </div>
            <div className="w-9 h-9 rounded-lg bg-secondary-container text-on-secondary-container border border-ink-border flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">
                local_gas_station
              </span>
            </div>
          </div>

          <SliderField
            label="Fuel / Convenience Stops per Week"
            valueText={`${budget.fuelStopsPerWeek} stops`}
            min={1}
            max={14}
            step={1}
            value={budget.fuelStopsPerWeek}
            onChange={(v) => updateBudgetField('fuelStopsPerWeek', v)}
            tone="sage"
          />
          <SliderField
            label="Unfiltered Spend/Stop (No Firewall)"
            valueText={`$${budget.unplannedSpendPerStop}`}
            min={0}
            max={35}
            step={1}
            value={budget.unplannedSpendPerStop}
            onChange={(v) => updateBudgetField('unplannedSpendPerStop', v)}
            tone="sage"
          />
          <SliderField
            label="Firewall Hard Cap per Stop"
            valueText={`$${budget.firewallCapPerStop}`}
            min={0}
            max={15}
            step={1}
            value={budget.firewallCapPerStop}
            onChange={(v) => updateBudgetField('firewallCapPerStop', v)}
            tone="sage"
          />

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-outline-variant/60">
            <SliderField
              label="Sightseeing & Fun/Mo"
              valueText={`$${budget.sightseeingFun}`}
              min={0}
              max={600}
              step={10}
              value={budget.sightseeingFun}
              onChange={(v) => updateBudgetField('sightseeingFun', v)}
              tone="sage"
            />
            <SliderField
              label="Souvenirs & Film/Mo"
              valueText={`$${budget.souvenirs}`}
              min={0}
              max={400}
              step={10}
              value={budget.souvenirs}
              onChange={(v) => updateBudgetField('souvenirs', v)}
              tone="sage"
            />
          </div>

          <div className="bg-secondary-container/50 border border-ink-border rounded-lg p-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="flex flex-col min-w-0">
              <span className="font-label-sm text-[10px] uppercase text-on-secondary-fixed-variant truncate">
                Capped Spend/Wk
              </span>
              <span className="font-kpi-md text-kpi-md text-on-surface tabular-nums truncate">
                ${metrics.weeklyFirewallSpend.toFixed(0)}
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label-sm text-[10px] uppercase text-on-secondary-fixed-variant truncate">
                Leak Saved/Wk
              </span>
              <span className="font-kpi-md text-kpi-md text-tertiary tabular-nums truncate">
                ${metrics.weeklyImpulseLeak.toFixed(0)}
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label-sm text-[10px] uppercase text-on-secondary-fixed-variant truncate">
                12-Wk Saved
              </span>
              <span className="font-kpi-md text-kpi-md text-secondary tabular-nums truncate">
                ${Math.round(metrics.twelveWkImpulseSaved).toLocaleString()}
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label-sm text-[10px] uppercase text-on-secondary-fixed-variant truncate">
                Annual Saved
              </span>
              <span className="font-kpi-md text-kpi-md text-on-surface tabular-nums truncate">
                ${Math.round(metrics.annualImpulseSaved).toLocaleString()}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Live Readouts & Charts */}
      <div className="lg:col-span-7 flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="tactile-card rounded-xl p-4 bg-secondary-container/25">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm uppercase text-on-secondary-fixed-variant">
                Total Core Survival Floor
              </span>
              <span className="px-2 py-0.5 rounded-full bg-canyon-ink text-primary-fixed-dim font-label-sm text-label-sm tabular-nums">
                {metrics.canBreakEven
                  ? `${metrics.workdaysToBreakEven.toFixed(1)} workdays/mo`
                  : 'Net <= $0/day'}
              </span>
            </div>
            <div className="font-kpi-lg text-kpi-lg text-secondary mt-1 tabular-nums">
              ${Math.round(metrics.totalCoreSurvival).toLocaleString()}/mo
            </div>
            <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
              ${Math.round(metrics.monthlyFuel + budget.insurance + budget.maintReserve)} driving + ${budget.food} solo food + ${budget.phoneData + budget.laundry + budget.lodging} ops/lodging
              {includePupsInCore ? ` + $${metrics.pupMonthlyTotal} pups` : ''}
            </p>
          </div>

          <div className="tactile-card rounded-xl p-4 bg-primary-fixed/35">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm uppercase text-on-primary-fixed-variant">
                Freedom Margin (Pre-Fun)
              </span>
              <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm tabular-nums">
                {metrics.freedomRate.toFixed(1)}%
              </span>
            </div>
            <div
              className={`font-kpi-lg text-kpi-lg mt-1 tabular-nums ${
                metrics.freedomMargin >= 0 ? 'text-primary' : 'text-tertiary'
              }`}
            >
              {metrics.freedomMargin >= 0 ? '+' : '-'}$
              {Math.abs(Math.round(metrics.freedomMargin)).toLocaleString()}/mo
            </div>
            <p className="text-xs text-on-surface-variant mt-1">
              Net after capped pump &amp; fun (${Math.round(metrics.totalFunAndImpulse)}):{' '}
              <strong className="text-on-surface tabular-nums">
                {metrics.netAfterPersonal >= 0 ? '+' : '-'}$
                {Math.abs(Math.round(metrics.netAfterPersonal)).toLocaleString()}/mo
              </strong>
            </p>
          </div>

          <div className="tactile-card rounded-xl p-4">
            <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
              {budget.mpg} MPG vs. $0.38/mi Legacy Savings
            </span>
            <div className="font-kpi-md text-kpi-md text-secondary mt-1 tabular-nums">
              {metrics.savingsVsLegacy >= 0 ? '+' : '-'}$
              {Math.abs(Math.round(metrics.savingsVsLegacy)).toLocaleString()}/mo
            </div>
            <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
              {metrics.totalMiles} total mi: ${Math.round(metrics.monthlyFuel)} actual gas vs. ${Math.round(metrics.legacyDrivingCost)} @ $0.38/mi
            </p>
          </div>

          <div className="tactile-card rounded-xl p-4">
            <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
              Monthly IRS H2 Write-Off ({budget.localMiles} biz mi)
            </span>
            <div className="font-kpi-md text-kpi-md text-on-surface mt-1 tabular-nums">
              ${Math.round(metrics.monthlyIrsDeduction).toLocaleString()}/mo
            </div>
            <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
              Deduction @ $0.76/mi vs. ${Math.round(budget.localMiles * metrics.fuelPerMile)} actual pump cost for those miles
            </p>
          </div>
        </div>

        {/* Dynamic 12-Week Trajectory Bar Card */}
        <section className="tactile-card rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                12-Week Winter Run Trajectory (Net Cash + ${Math.round(metrics.twelveWkImpulseSaved).toLocaleString()} Firewall Boost)
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                12-Week Cumulative Cash Reserve
              </h3>
            </div>
            <span
              className={`font-kpi-md text-kpi-md tabular-nums ${
                metrics.netAfterPersonal >= 0 ? 'text-secondary' : 'text-tertiary'
              }`}
            >
              {metrics.netAfterPersonal >= 0 ? '+' : '-'}$
              {Math.abs(
                metrics.weeklyTrajectory[11]?.cumulativeReserve ?? 0
              ).toLocaleString()}
            </span>
          </div>

          <div className="w-full bg-topo-parchment border border-ink-border rounded-lg p-3">
            <svg
              aria-label="12-Week Reserve Climb Chart"
              className="w-full h-16 overflow-visible"
              viewBox="0 0 280 64"
            >
              {metrics.weeklyTrajectory.map((pt, i) => {
                const ratio = Math.min(1, Math.abs(pt.cumulativeReserve) / maxAbsTrajectory);
                const h = Math.max(6, Math.round(ratio * 54));
                const fill =
                  pt.cumulativeReserve < 0
                    ? '#a73131'
                    : i < 3
                    ? '#d6cbb8'
                    : i < 6
                    ? '#bd5621'
                    : i < 9
                    ? '#9d3e07'
                    : '#3a684d';
                return (
                  <rect
                    key={pt.week}
                    x={i * 24}
                    y={60 - h}
                    width={16}
                    height={h}
                    rx={2}
                    fill={fill}
                  >
                    <title>
                      Week {pt.week}: {pt.cumulativeReserve >= 0 ? '+' : '-'}$
                      {Math.abs(pt.cumulativeReserve).toLocaleString()}
                    </title>
                  </rect>
                );
              })}
            </svg>
            <div className="flex justify-between items-center mt-1.5 font-label-sm text-[10px] uppercase text-on-surface-variant">
              <span>WK 1 · BUCKS CO. EXIT</span>
              <span>WK 6 · TEXAS / TUCSON</span>
              <span className={metrics.netAfterPersonal >= 0 ? 'text-secondary' : 'text-tertiary'}>
                WK 12 · {metrics.netAfterPersonal >= 0 ? 'NET SURPLUS' : 'MONTHLY DEFICIT'}
              </span>
            </div>
          </div>
        </section>

        {/* Normalized 5-Segment Dollar Distribution Card */}
        <section className="tactile-parchment rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                Monthly Dollar Distribution{' '}
                {distSegments.isDeficit
                  ? `(Deficit: -$${Math.round(distSegments.totalOutflow - budget.income).toLocaleString()}/mo)`
                  : '(% of Income)'}
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Every Dollar Assigned
              </h3>
            </div>
            <span className="material-symbols-outlined text-primary text-[20px]">
              view_module
            </span>
          </div>

          <div className="w-full h-4 rounded-full overflow-hidden flex bg-track-tan border border-ink-border">
            <div
              className="h-full bg-secondary transition-all duration-200"
              style={{ width: `${distSegments.surplusPct}%` }}
            />
            <div
              className="h-full bg-primary transition-all duration-200"
              style={{ width: `${distSegments.fuelInsPct}%` }}
            />
            <div
              className="h-full bg-primary-container transition-all duration-200"
              style={{ width: `${distSegments.pupPct}%` }}
            />
            <div
              className="h-full bg-canyon-ink transition-all duration-200"
              style={{ width: `${distSegments.livingPct}%` }}
            />
            <div
              className="h-full bg-tertiary transition-all duration-200"
              style={{ width: `${distSegments.funPct}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            <LegendDot color="bg-secondary" label="Cash Surplus" pct={distSegments.surplusPct} />
            <LegendDot color="bg-primary" label="Gas & Insurance" pct={distSegments.fuelInsPct} />
            <LegendDot color="bg-canyon-ink" label="Food/Phone/Lodg" pct={distSegments.livingPct} />
            <LegendDot color="bg-primary-container" label="Two Pups Care" pct={distSegments.pupPct} />
            <LegendDot color="bg-tertiary" label="Pump & Fun" pct={distSegments.funPct} />
          </div>
        </section>

        {/* Recharts Pair */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="tactile-card rounded-xl p-4">
            <h4 className="font-label-md text-label-md uppercase text-on-surface mb-2">
              Monthly Income Allocation
            </h4>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={78}
                    stroke="#1c1917"
                    strokeWidth={1.5}
                  >
                    {donutData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => `$${val.toLocaleString()}/mo`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="tactile-card rounded-xl p-4">
            <h4 className="font-label-md text-label-md uppercase text-on-surface mb-2">
              4 Scenarios: Pre-Tax Surplus ($/mo)
            </h4>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scenarioBarData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d6cbb8" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#1d1c16' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#1d1c16' }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    formatter={(val: number) =>
                      `${val >= 0 ? '+' : '-'}$${Math.abs(val).toLocaleString()}/mo`
                    }
                  />
                  <Bar dataKey="surplus" radius={[6, 6, 0, 0]} stroke="#1c1917" strokeWidth={1.5}>
                    {scenarioBarData.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={
                          entry.surplus < 0
                            ? '#a73131'
                            : idx === 3
                            ? '#9d3e07'
                            : '#3a684d'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
