import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NumberInputField, SliderField } from './CalcControls';

export const LodgingCalc: React.FC = () => {
  const {
    crew,
    lodgingCalc,
    setLodgingCalc,
    resetLodgingCalc,
    lodgingMetrics,
    updateBudgetField,
  } = useApp();

  const [appliedMsg, setAppliedMsg] = useState<string | null>(null);

  const applyModeToBudget = (modeId: typeof lodgingCalc.selectedMode, monthlyAvg: number) => {
    setLodgingCalc((p) => ({ ...p, selectedMode: modeId }));
    updateBudgetField('lodging', monthlyAvg);
    setAppliedMsg(`Applied $${monthlyAvg}/mo lodging to live Survival Budget!`);
    window.setTimeout(() => setAppliedMsg(null), 2600);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: TrustedHousesitters Exact Breakeven */}
      <div className="lg:col-span-5 tactile-card rounded-xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Late-2025/2026 Fee Math
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
              TrustedHousesitters Breakeven Calculator
            </h3>
          </div>
          <button
            type="button"
            onClick={resetLodgingCalc}
            className="tactile-pill px-2.5 py-1 rounded-lg bg-topo-parchment font-label-sm text-[10px] uppercase"
          >
            Reset
          </button>
        </div>

        <p className="text-xs text-on-surface-variant">
          Basic ($129/yr) &amp; Standard ($169/yr) add a <strong>$12 booking fee per sit</strong>. Premium ($259/yr) removes booking fees &amp; adds sit-cancellation protection.
        </p>

        <SliderField
          label="Expected Confirmed Sits This Year"
          valueText={`${lodgingCalc.expectedSits} sits`}
          min={1}
          max={15}
          step={1}
          value={lodgingCalc.expectedSits}
          onChange={(v) => setLodgingCalc((p) => ({ ...p, expectedSits: v }))}
        />

        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-topo-parchment border border-ink-border cursor-pointer text-xs font-bold">
          <input
            type="checkbox"
            checked={lodgingCalc.use30Discount}
            onChange={(e) =>
              setLodgingCalc((p) => ({ ...p, use30Discount: e.target.checked }))
            }
            className="accent-primary w-4 h-4"
          />
          <span>
            Apply 30% Signup Discount (Premium beats Standard at {lodgingMetrics.breakevenVsStandard} sits &amp; Basic at {lodgingMetrics.breakevenVsBasic} sits)
          </span>
        </label>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-surface-container-low border border-ink-border p-3 text-center">
            <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
              Basic
            </div>
            <div className="font-kpi-md text-kpi-md tabular-nums mt-1">
              ${lodgingMetrics.thBasic}
            </div>
            <div className="text-[10px] text-on-surface-variant">+$12/sit</div>
          </div>
          <div className="rounded-xl bg-surface-container-low border border-ink-border p-3 text-center">
            <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
              Standard
            </div>
            <div className="font-kpi-md text-kpi-md tabular-nums mt-1">
              ${lodgingMetrics.thStandard}
            </div>
            <div className="text-[10px] text-on-surface-variant">+$12/sit</div>
          </div>
          <div className="rounded-xl bg-secondary-container border-2 border-ink-border p-3 text-center">
            <div className="font-label-sm text-[10px] uppercase text-on-secondary-container">
              Premium
            </div>
            <div className="font-kpi-md text-kpi-md text-on-secondary-container tabular-nums mt-1">
              ${lodgingMetrics.thPremium}
            </div>
            <div className="text-[10px] text-on-secondary-container">$0/sit fee</div>
          </div>
        </div>

        <div className="tactile-ink rounded-xl p-3.5 text-xs space-y-1.5">
          <div className="font-label-sm uppercase text-primary-fixed-dim">
            Lowest Cost at {lodgingCalc.expectedSits} Sits: {lodgingMetrics.bestTier}
          </div>
          <p className="text-inverse-on-surface/85">
            Premium ($259{lodgingCalc.use30Discount ? ' × 0.7 = $181' : ''}) beats Standard at{' '}
            <strong>{lodgingMetrics.breakevenVsStandard} sits</strong> and beats Basic at{' '}
            <strong>{lodgingMetrics.breakevenVsBasic} sits</strong>. Pair with{' '}
            <strong>House Sitters America ($49/yr, $0 fees)</strong> and filter for hosts who welcome{' '}
            {crew.pupOneName} &amp; {crew.pupTwoName}!
          </p>
        </div>
      </div>

      {/* Right: Dynamic Stay-Length Lodging Arbitrage */}
      <div className="lg:col-span-7 tactile-card rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Interactive {lodgingCalc.stayDays}-Day Winter Stay Comparator
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Lodging Arbitrage &amp; Two-Pups Compatibility
            </h3>
          </div>
          {appliedMsg && (
            <span className="px-2.5 py-1 rounded-full bg-secondary text-on-secondary text-[11px] font-bold">
              {appliedMsg}
            </span>
          )}
        </div>

        <div className="rounded-xl bg-topo-parchment border border-ink-border p-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <SliderField
            label="Trip Stay Length"
            valueText={`${lodgingCalc.stayDays} days`}
            min={14}
            max={180}
            step={7}
            value={lodgingCalc.stayDays}
            onChange={(v) => setLodgingCalc((p) => ({ ...p, stayDays: v }))}
          />
          <NumberInputField
            label="Motel Nightly Base"
            value={lodgingCalc.motelNightlyRate}
            onChange={(v) => setLodgingCalc((p) => ({ ...p, motelNightlyRate: v }))}
            prefix="$"
            suffix="/nt"
            min={35}
            max={300}
            step={5}
          />
          <NumberInputField
            label="Long-Stay Discount"
            value={lodgingCalc.motelDiscountPct}
            onChange={(v) => setLodgingCalc((p) => ({ ...p, motelDiscountPct: v }))}
            suffix="% off"
            min={0}
            max={75}
            step={1}
          />
          <NumberInputField
            label="RV Park Monthly"
            value={lodgingCalc.rvMonthlyRate}
            onChange={(v) => setLodgingCalc((p) => ({ ...p, rvMonthlyRate: v }))}
            prefix="$"
            suffix="/mo"
            min={200}
            max={1800}
            step={25}
          />
        </div>

        <div className="space-y-2.5">
          {lodgingMetrics.modes.map((row) => {
            const isSelected = lodgingCalc.selectedMode === row.id;
            return (
              <div
                key={row.id}
                onClick={() => setLodgingCalc((p) => ({ ...p, selectedMode: row.id }))}
                className={`cursor-pointer rounded-xl border-2 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-all ${
                  isSelected
                    ? 'bg-primary-fixed/35 border-ink-border shadow-tactile-sm'
                    : 'bg-topo-parchment border-ink-border/60 hover:border-ink-border'
                }`}
              >
                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-sm text-on-surface">
                      {row.mode}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-[10px] uppercase">
                      {row.pupBadge}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {row.detail}
                  </p>
                </div>
                <div className="shrink-0 sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-2">
                  <div>
                    <div className="font-kpi-md text-kpi-md text-primary tabular-nums">
                      ${row.costForStay.toLocaleString()}
                    </div>
                    <div className="text-[10px] font-bold uppercase text-on-surface-variant tabular-nums">
                      ~${row.monthlyEquivalent.toLocaleString()}/mo · {lodgingCalc.stayDays}d
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      applyModeToBudget(row.id, row.monthlyEquivalent);
                    }}
                    className="tactile-pill px-2.5 py-1 rounded-lg bg-canyon-ink text-inverse-on-surface font-label-sm text-[10px] uppercase"
                  >
                    Use ${row.monthlyEquivalent}/mo
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
