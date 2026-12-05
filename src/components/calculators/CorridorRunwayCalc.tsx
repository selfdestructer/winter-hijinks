import React from 'react';
import { useApp } from '../../context/AppContext';
import { CORRIDOR_STOPS } from '../../data/corridorStops';
import { NumberInputField, SliderField } from './CalcControls';

export const CorridorRunwayCalc: React.FC = () => {
  const {
    budget,
    updateBudgetField,
    corridorCalc,
    setCorridorCalc,
    resetCorridorCalc,
    corridorMetrics,
    metrics,
  } = useApp();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Corridor & Runway Controls */}
      <div className="lg:col-span-5 tactile-card rounded-xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Segment AAA Gas + Cash Runway
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
              Corridor Route Fuel &amp; Runway Engine
            </h3>
          </div>
          <button
            type="button"
            onClick={resetCorridorCalc}
            className="tactile-pill px-2.5 py-1 rounded-lg bg-topo-parchment font-label-sm text-[10px] uppercase"
          >
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-on-surface-variant">
              Origin Hub
            </span>
            <select
              value={corridorCalc.originStopId}
              onChange={(e) =>
                setCorridorCalc((p) => ({ ...p, originStopId: e.target.value }))
              }
              className="rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-2 text-xs font-bold text-on-surface"
            >
              {CORRIDOR_STOPS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.stateCode})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-on-surface-variant">
              Destination Hub
            </span>
            <select
              value={corridorCalc.destStopId}
              onChange={(e) =>
                setCorridorCalc((p) => ({ ...p, destStopId: e.target.value }))
              }
              className="rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-2 text-xs font-bold text-on-surface"
            >
              {CORRIDOR_STOPS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.stateCode})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 items-end">
          <NumberInputField
            label="Your Baseline $/gal"
            value={budget.gasPrice}
            onChange={(v) => updateBudgetField('gasPrice', v)}
            prefix="$"
            suffix="/gal"
            min={0.5}
            max={12}
            step={0.01}
          />
          <label className="flex items-center gap-2 p-2.5 rounded-xl bg-topo-parchment border border-ink-border cursor-pointer text-xs font-bold">
            <input
              type="checkbox"
              checked={corridorCalc.roundTrip}
              onChange={(e) =>
                setCorridorCalc((p) => ({ ...p, roundTrip: e.target.checked }))
              }
              className="accent-primary w-4 h-4"
            />
            <span>Round-Trip (×2 mi)</span>
          </label>
        </div>

        <SliderField
          label="Starting Cash Savings"
          valueText={`$${corridorCalc.startingSavings.toLocaleString()}`}
          min={0}
          max={15000}
          step={100}
          value={corridorCalc.startingSavings}
          onChange={(v) => setCorridorCalc((p) => ({ ...p, startingSavings: v }))}
        />

        <div className="grid grid-cols-2 gap-3">
          <SliderField
            label="Winter Run Length"
            valueText={`${corridorCalc.tripWeeks} wks`}
            min={2}
            max={26}
            step={1}
            value={corridorCalc.tripWeeks}
            onChange={(v) => setCorridorCalc((p) => ({ ...p, tripWeeks: v }))}
          />
          <SliderField
            label="Stacked Workdays / Wk"
            valueText={`${corridorCalc.workdaysPerWeek} d/wk`}
            min={0}
            max={6}
            step={0.5}
            value={corridorCalc.workdaysPerWeek}
            onChange={(v) => setCorridorCalc((p) => ({ ...p, workdaysPerWeek: v }))}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <SliderField
            label="Side-Trail / Detour Buffer"
            valueText={`+${corridorCalc.detourPct}%`}
            min={0}
            max={35}
            step={5}
            value={corridorCalc.detourPct}
            onChange={(v) => setCorridorCalc((p) => ({ ...p, detourPct: v }))}
            tone="sage"
          />
          <SliderField
            label="On-Route Backhaul / Leg"
            valueText={`$${corridorCalc.backhaulPerLeg}`}
            min={0}
            max={400}
            step={15}
            value={corridorCalc.backhaulPerLeg}
            onChange={(v) => setCorridorCalc((p) => ({ ...p, backhaulPerLeg: v }))}
            tone="sage"
          />
        </div>

        <div className="tactile-parchment rounded-xl p-3.5 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span>Route Distance ({corridorCalc.roundTrip ? 'Round-Trip' : 'One-Way'})</span>
            <strong className="tabular-nums">
              {corridorMetrics.totalRouteMiles.toLocaleString()} mi ({corridorMetrics.gallonsRequired.toFixed(1)} gal @ {budget.mpg} MPG)
            </strong>
          </div>
          <div className="flex justify-between">
            <span>Corridor Avg AAA Fuel (${corridorMetrics.avgCorridorGasPrice.toFixed(2)}/gal)</span>
            <strong className="tabular-nums">${corridorMetrics.transitFuelCost.toFixed(2)}</strong>
          </div>
          <div className="flex justify-between">
            <span>Fuel Arbitrage vs. ${budget.gasPrice.toFixed(2)}/gal Baseline</span>
            <strong className="text-secondary tabular-nums">
              {corridorMetrics.fuelSpreadSavings >= 0 ? 'Saves ' : 'Adds '}$
              {Math.abs(corridorMetrics.fuelSpreadSavings).toFixed(2)}
            </strong>
          </div>
          <div className="flex justify-between border-t border-ink-border/30 pt-1.5 font-extrabold">
            <span>Net Transit Fuel (After ${corridorMetrics.backhaulOffset} Backhaul)</span>
            <span className="text-primary tabular-nums">
              ${corridorMetrics.netTransitFuelCost.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Cash Reserve KPIs + Hub Arbitrage Table */}
      <div className="lg:col-span-7 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="tactile-card rounded-xl p-3.5">
            <span className="font-label-sm text-[10px] uppercase text-on-surface-variant">
              Weekly Living Burn
            </span>
            <div className="font-kpi-md text-kpi-md text-on-surface tabular-nums mt-1">
              ${Math.round(corridorMetrics.weeklyLivingCost).toLocaleString()}/wk
            </div>
            <div className="text-[10px] text-on-surface-variant">
              Core + Pups + Fun
            </div>
          </div>
          <div className="tactile-card rounded-xl p-3.5">
            <span className="font-label-sm text-[10px] uppercase text-on-surface-variant">
              Weekly Stack Income
            </span>
            <div className="font-kpi-md text-kpi-md text-secondary tabular-nums mt-1">
              ${Math.round(corridorMetrics.weeklyWorkIncome).toLocaleString()}/wk
            </div>
            <div className="text-[10px] text-on-surface-variant">
              {corridorCalc.workdaysPerWeek}d × ${Math.round(metrics.dailyNetDirect)} net
            </div>
          </div>
          <div className="tactile-card rounded-xl p-3.5 bg-primary-fixed/35">
            <span className="font-label-sm text-[10px] uppercase text-on-primary-fixed-variant">
              0-Income Runway
            </span>
            <div className="font-kpi-md text-kpi-md text-primary tabular-nums mt-1">
              {corridorMetrics.zeroIncomeRunwayWeeks.toFixed(1)} wks
            </div>
            <div className="text-[10px] text-on-surface-variant">
              Pure savings buffer
            </div>
          </div>
          <div className="tactile-ink rounded-xl p-3.5">
            <span className="font-label-sm text-[10px] uppercase text-primary-fixed-dim">
              Wk {corridorCalc.tripWeeks} Cash End
            </span>
            <div className="font-kpi-md text-kpi-md tabular-nums mt-1">
              ${Math.round(corridorMetrics.endingCashReserve).toLocaleString()}
            </div>
            <div className="text-[10px] text-inverse-on-surface/75">
              {corridorMetrics.weeklyNetCashflow >= 0 ? '+' : '-'}$
              {Math.abs(Math.round(corridorMetrics.weeklyNetCashflow))}/wk pace
            </div>
          </div>
        </div>

        <div className="tactile-card rounded-xl p-5 space-y-3">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Winter Hub Fuel &amp; Tax Arbitrage
            </span>
            <h4 className="font-headline-sm text-headline-sm text-on-surface">
              How Each Destination Impacts Your Monthly Gas &amp; Tax Burden
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead>
                <tr className="border-b-2 border-ink-border bg-topo-parchment font-mono text-[10px] uppercase text-on-surface-variant">
                  <th className="py-2 px-2.5">Winter Hub</th>
                  <th className="py-2 px-2 text-right">AAA Gas</th>
                  <th className="py-2 px-2 text-right">vs. ${budget.gasPrice.toFixed(2)}</th>
                  <th className="py-2 px-2">Tax Posture</th>
                  <th className="py-2 px-2">Temp · Work · Pup</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-border/15">
                {corridorMetrics.hubComparisons.map((row) => (
                  <tr key={row.stop.id} className="hover:bg-surface-container-low">
                    <td className="py-2 px-2.5 font-bold text-on-surface">
                      {row.stop.name}
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-bold">
                      ${row.stop.gasPriceNov2026.toFixed(2)}
                    </td>
                    <td
                      className={`py-2 px-2 text-right font-mono font-extrabold ${
                        row.monthlyGasSavingsVsHome >= 0 ? 'text-secondary' : 'text-tertiary'
                      }`}
                    >
                      {row.monthlyGasSavingsVsHome >= 0 ? '+' : '-'}$
                      {Math.abs(row.monthlyGasSavingsVsHome)}/mo
                    </td>
                    <td className="py-2 px-2 text-on-surface-variant">
                      {row.estimatedTaxSavingsNote}
                    </td>
                    <td className="py-2 px-2 font-mono text-[11px] text-primary">
                      {row.compositeScore}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
