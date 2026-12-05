import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ALL_STATE_OPTIONS,
  getStateVerdict,
  STANDARD_DEDUCTION_SINGLE_2026,
} from '../../utils/calculatorEngine';
import { SliderField } from './CalcControls';

export const TaxStatesCalc: React.FC = () => {
  const {
    budget,
    metrics,
    taxCalc,
    setTaxCalc,
    resetTaxCalc,
    taxMetrics,
    tripLogs,
    mileageMetrics,
  } = useApp();

  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const flashNotice = (msg: string) => {
    setSyncNotice(msg);
    window.setTimeout(() => setSyncNotice((p) => (p === msg ? null : p)), 2800);
  };

  const syncFromTripLedger = () => {
    if (tripLogs.length === 0) {
      flashNotice('No entries in Trip Ledger yet.');
      return;
    }
    let h1 = 0;
    let h2 = 0;
    let totalGross = 0;
    const byState = new Map<string, { days: number; gross: number }>();

    for (const log of tripLogs) {
      totalGross += log.grossEarned;
      const month = Number(log.date.slice(5, 7)) || 12;
      if (month <= 6) h1 += log.businessMiles;
      else h2 += log.businessMiles;

      const code = log.stateCode.trim().toUpperCase().slice(0, 2);
      if (code) {
        const cur = byState.get(code) ?? { days: 0, gross: 0 };
        byState.set(code, {
          days: cur.days + (log.hoursWorked > 0 || log.grossEarned > 0 ? 1 : 0),
          gross: cur.gross + log.grossEarned,
        });
      }
    }

    const stops = Array.from(byState.entries()).map(([stateCode, vals], idx) => ({
      id: `ledger-st-${idx}-${Date.now()}`,
      stateCode,
      daysWorked: vals.days,
      grossEarned: Math.round(vals.gross),
    }));

    setTaxCalc((prev) => ({
      ...prev,
      h1Miles: Math.round(h1),
      h2Miles: Math.round(h2),
      gross1099Annual: Math.round(totalGross),
      stateStops: stops.length > 0 ? stops : prev.stateStops,
    }));
    flashNotice(`Synced ${tripLogs.length} Trip Ledger rows into 2026 Tax & States!`);
  };

  const syncWorkMilesFromTankLog = () => {
    const workMi = Math.round(mileageMetrics.totalWorkMiles);
    setTaxCalc((prev) => ({
      ...prev,
      h2Miles: workMi,
    }));
    flashNotice(`Loaded ${workMi.toLocaleString()} logged work miles into H2 2026!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 tactile-card rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              2026 Rare Split-Year IRS Rules
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
              Schedule C Mileage &amp; Federal Tax Set-Aside
            </h3>
          </div>
          <button
            type="button"
            onClick={resetTaxCalc}
            className="tactile-pill px-2.5 py-1 rounded-lg bg-topo-parchment font-label-sm text-[10px] uppercase"
          >
            Reset
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={syncFromTripLedger}
            className="tactile-pill px-2.5 py-1 rounded-lg bg-secondary-container text-on-secondary-container text-[11px] font-extrabold"
          >
            Sync Trip Ledger ({tripLogs.length})
          </button>
          <button
            type="button"
            onClick={syncWorkMilesFromTankLog}
            className="tactile-pill px-2.5 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed text-[11px] font-extrabold"
          >
            Pull Tank Work Mi ({mileageMetrics.totalWorkMiles} mi)
          </button>
        </div>

        {syncNotice && (
          <div className="rounded-lg bg-secondary-container/50 border border-secondary px-3 py-1.5 text-xs font-bold text-on-secondary-container">
            {syncNotice}
          </div>
        )}

        <SliderField
          label="H1 2026 Business Miles (Jan–Jun @ 72.5¢)"
          valueText={`${taxCalc.h1Miles.toLocaleString()} mi`}
          min={0}
          max={10000}
          step={50}
          value={taxCalc.h1Miles}
          onChange={(v) => setTaxCalc((p) => ({ ...p, h1Miles: v }))}
        />
        <SliderField
          label="H2 2026 Business Miles (Jul–Dec @ 76.0¢)"
          valueText={`${taxCalc.h2Miles.toLocaleString()} mi`}
          min={0}
          max={10000}
          step={50}
          value={taxCalc.h2Miles}
          onChange={(v) => setTaxCalc((p) => ({ ...p, h2Miles: v }))}
        />
        <SliderField
          label="Annual 1099 Gross Earnings"
          valueText={`$${taxCalc.gross1099Annual.toLocaleString()}`}
          min={0}
          max={60000}
          step={250}
          value={taxCalc.gross1099Annual}
          onChange={(v) => setTaxCalc((p) => ({ ...p, gross1099Annual: v }))}
        />
        <SliderField
          label="Other Schedule C Ops (Phone %, Routing, Fees)"
          valueText={`$${taxCalc.otherScheduleC.toLocaleString()}`}
          min={0}
          max={5000}
          step={40}
          value={taxCalc.otherScheduleC}
          onChange={(v) => setTaxCalc((p) => ({ ...p, otherScheduleC: v }))}
        />

        <div className="tactile-parchment rounded-xl p-3.5 space-y-2 text-xs">
          <div className="flex justify-between">
            <span>IRS Mileage Deduction (H1 + H2)</span>
            <strong className="text-secondary tabular-nums">
              ${taxMetrics.totalMileageDeduction.toFixed(2)}
            </strong>
          </div>
          <div className="flex justify-between">
            <span>Actual {budget.mpg} MPG Pump Cost (${budget.gasPrice.toFixed(2)}/gal)</span>
            <strong className="tabular-nums">
              ${taxMetrics.actualPumpForBizMiles.toFixed(2)}
            </strong>
          </div>
          <div className="flex justify-between">
            <span>Tax Shield Above Pump Spend</span>
            <strong className="text-secondary tabular-nums">
              +${taxMetrics.taxShieldBonus.toFixed(2)}
            </strong>
          </div>
          <div className="flex justify-between border-t border-ink-border/30 pt-2">
            <span>Estimated Net Schedule C Profit</span>
            <strong className="tabular-nums">
              ${Math.round(taxMetrics.netScheduleC).toLocaleString()}
            </strong>
          </div>
          <div className="flex justify-between">
            <span>Est. 15.3% SE Tax (92.35% base ≥ $400)</span>
            <strong className="text-primary tabular-nums">
              ${Math.round(taxMetrics.estimatedSeTax).toLocaleString()}
            </strong>
          </div>
          <div className="flex justify-between">
            <span>Est. Federal Income Tax (after ½ SE + 20% QBI + ${STANDARD_DEDUCTION_SINGLE_2026.toLocaleString()} Std Ded.)</span>
            <strong className="tabular-nums">
              ${Math.round(taxMetrics.estimatedFederalIncomeTax).toLocaleString()}
            </strong>
          </div>
          <div className="flex justify-between border-t border-ink-border/30 pt-2 font-extrabold">
            <span>Total Est. Federal Tax · Quarterly 1040-ES</span>
            <span className="text-primary tabular-nums">
              ${Math.round(taxMetrics.totalFederalTax).toLocaleString()} ($
              {Math.round(taxMetrics.quarterly1040Es).toLocaleString()}/qtr ·{' '}
              {taxMetrics.effectiveTaxSetAsidePct.toFixed(1)}%)
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-surface-container-low border border-ink-border p-3 text-xs text-on-surface-variant space-y-1">
          <div className="font-extrabold text-on-surface">
            2026 Federal Form Reminders
          </div>
          <p>
            • <strong>Form 1099-NEC</strong> raised from $600 to <strong>$2,000</strong> for 2026 payments.
          </p>
          <p>
            • <strong>Form 1099-K</strong> restored to <strong>$20,000+ AND 200+ transactions</strong>.
          </p>
          <p>
            • <strong>Schedule SE</strong> triggers when 92.35% of net profit reaches <strong>$400+</strong> (~$433 net profit).
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 tactile-card rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Multi-State Stop Builder · {taxMetrics.triggeredStateCount} Filing Trigger(s)
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Check Nonresident Filing Triggers Before You Work
            </h3>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              GA 5% test uses total annual income (${taxMetrics.stateCheckTotalGross.toLocaleString()}). Est. nonresident state tax across triggered stops: <strong>${taxMetrics.estimatedTotalStateTax.toLocaleString()}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setTaxCalc((prev) => ({
                ...prev,
                stateStops: [
                  ...prev.stateStops,
                  { id: 'st-' + Date.now(), stateCode: 'NC', daysWorked: 1, grossEarned: 200 },
                ],
              }))
            }
            className="tactile-pill px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm uppercase shrink-0"
          >
            + Add State
          </button>
        </div>

        <div className="space-y-3">
          {taxCalc.stateStops.map((st) => {
            const v = getStateVerdict(
              st.stateCode,
              st.daysWorked,
              st.grossEarned,
              taxMetrics.stateCheckTotalGross
            );
            return (
              <div
                key={st.id}
                className="rounded-xl bg-topo-parchment border-2 border-ink-border p-3.5 space-y-2.5"
              >
                <div className="grid grid-cols-12 gap-2 items-end">
                  <label className="col-span-4 sm:col-span-3 flex flex-col gap-1">
                    <span className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                      State
                    </span>
                    <select
                      value={st.stateCode}
                      onChange={(e) =>
                        setTaxCalc((prev) => ({
                          ...prev,
                          stateStops: prev.stateStops.map((item) =>
                            item.id === st.id ? { ...item, stateCode: e.target.value } : item
                          ),
                        }))
                      }
                      className="rounded-lg border-2 border-ink-border bg-card-cream px-2 py-1.5 text-xs font-extrabold"
                    >
                      {ALL_STATE_OPTIONS.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="col-span-3 sm:col-span-3 flex flex-col gap-1">
                    <span className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                      Work Days
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={st.daysWorked}
                      onChange={(e) =>
                        setTaxCalc((prev) => ({
                          ...prev,
                          stateStops: prev.stateStops.map((item) =>
                            item.id === st.id
                              ? { ...item, daysWorked: Math.max(0, Number(e.target.value) || 0) }
                              : item
                          ),
                        }))
                      }
                      className="rounded-lg border-2 border-ink-border bg-card-cream px-2 py-1.5 text-xs font-extrabold tabular-nums"
                    />
                  </label>

                  <label className="col-span-4 sm:col-span-4 flex flex-col gap-1">
                    <span className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                      Gross Earned ($)
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="50"
                      value={st.grossEarned}
                      onChange={(e) =>
                        setTaxCalc((prev) => ({
                          ...prev,
                          stateStops: prev.stateStops.map((item) =>
                            item.id === st.id
                              ? { ...item, grossEarned: Math.max(0, Number(e.target.value) || 0) }
                              : item
                          ),
                        }))
                      }
                      className="rounded-lg border-2 border-ink-border bg-card-cream px-2 py-1.5 text-xs font-extrabold tabular-nums"
                    />
                  </label>

                  <div className="col-span-1 sm:col-span-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setTaxCalc((prev) => ({
                          ...prev,
                          stateStops: prev.stateStops.filter((item) => item.id !== st.id),
                        }))
                      }
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-tertiary"
                      title="Remove state"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span
                    className={`px-2 py-0.5 rounded-full font-label-sm text-[10px] uppercase ${v.color}`}
                  >
                    {v.tier}
                  </span>
                  <span className="text-xs text-on-surface font-medium flex-1">
                    {v.verdict}
                  </span>
                  {v.estimatedStateTax > 0 && (
                    <span className="font-mono text-[11px] font-bold text-tertiary tabular-nums">
                      ~${v.estimatedStateTax} est. tax
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick cross-check of metrics.fuelPerMile */}
        <div className="text-[11px] text-on-surface-variant font-mono pt-1">
          Fuel benchmark synced to {budget.mpg} MPG @ ${budget.gasPrice.toFixed(2)}/gal (${metrics.fuelPerMile.toFixed(3)}/mi pump vs. $0.760/mi H2 IRS deduction).
        </div>
      </div>
    </div>
  );
};
