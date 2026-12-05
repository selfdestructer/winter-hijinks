import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NumberInputField, SliderField } from './CalcControls';

export const GigMixCalc: React.FC = () => {
  const {
    budget,
    updateBudgetField,
    metrics,
    gigMixCalc,
    setGigMixCalc,
    resetGigMixCalc,
    gigMixMetrics,
  } = useApp();

  const [syncedMsg, setSyncedMsg] = useState<string | null>(null);

  const syncMixToBudget = () => {
    updateBudgetField('income', Math.round(gigMixMetrics.grossAfterFees));
    updateBudgetField('localMiles', Math.round(gigMixMetrics.totalMiles));
    setSyncedMsg(
      `Synced $${Math.round(gigMixMetrics.grossAfterFees).toLocaleString()}/mo income & ${gigMixMetrics.totalMiles} local work mi to Budget Engine!`
    );
    window.setTimeout(() => setSyncedMsg(null), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: 4-Tier Monthly Volume Builders */}
      <div className="lg:col-span-6 space-y-4">
        <div className="tactile-card rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                Monthly 4-Tier Non-Courier Planner
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
                Build Your Monthly Work Mix
              </h3>
            </div>
            <button
              type="button"
              onClick={resetGigMixCalc}
              className="tactile-pill px-2.5 py-1 rounded-lg bg-topo-parchment font-label-sm text-[10px] uppercase"
            >
              Reset
            </button>
          </div>

          {/* Tier 1: Anchor Day Shifts */}
          <div className="rounded-xl bg-topo-parchment border border-ink-border p-3.5 space-y-2.5">
            <div className="font-label-sm text-xs uppercase text-on-surface flex items-center justify-between">
              <span>01 · Anchor Day Shifts (Instawork / Qwick / JobStack)</span>
              <span className="font-mono text-primary">
                ${Math.round(gigMixMetrics.tiers[0]?.gross ?? 0).toLocaleString()}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <NumberInputField
                label="Shifts/Mo"
                value={gigMixCalc.anchorShiftsPerMo}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, anchorShiftsPerMo: v }))}
                min={0}
                max={30}
                step={1}
              />
              <NumberInputField
                label="Hrs/Shift"
                value={gigMixCalc.anchorHoursPerShift}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, anchorHoursPerShift: v }))}
                min={0}
                max={14}
                step={0.5}
              />
              <NumberInputField
                label="Rate $/hr"
                value={gigMixCalc.anchorHourlyRate}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, anchorHourlyRate: v }))}
                prefix="$"
                min={0}
                max={100}
                step={1}
              />
              <NumberInputField
                label="Mi/Shift"
                value={gigMixCalc.anchorMilesPerShift}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, anchorMilesPerShift: v }))}
                suffix="mi"
                min={0}
                max={100}
                step={1}
              />
            </div>
          </div>

          {/* Tier 2: Zero-Mile Remote AI/UX */}
          <div className="rounded-xl bg-secondary-container/25 border border-ink-border p-3.5 space-y-2.5">
            <div className="font-label-sm text-xs uppercase text-on-surface flex items-center justify-between">
              <span>02 · Zero-Mile Remote AI &amp; UX (DataAnnotation / dscout)</span>
              <span className="font-mono text-secondary">
                ${Math.round(gigMixMetrics.tiers[1]?.gross ?? 0).toLocaleString()} ($0 fuel)
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <SliderField
                label="Remote Hours / Month"
                valueText={`${gigMixCalc.remoteHoursPerMo} hrs`}
                min={0}
                max={120}
                step={2}
                value={gigMixCalc.remoteHoursPerMo}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, remoteHoursPerMo: v }))}
                tone="sage"
              />
              <NumberInputField
                label="Effective Remote $/hr"
                value={gigMixCalc.remoteHourlyRate}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, remoteHourlyRate: v }))}
                prefix="$"
                suffix="/hr"
                min={0}
                max={150}
                step={1}
              />
            </div>
          </div>

          {/* Tier 3: Field Inspections & Mystery Audits */}
          <div className="rounded-xl bg-topo-parchment border border-ink-border p-3.5 space-y-2.5">
            <div className="font-label-sm text-xs uppercase text-on-surface flex items-center justify-between">
              <span>03 · Field Inspections &amp; Audits (iVueit / WeGoLook / BestMark)</span>
              <span className="font-mono text-primary">
                ${Math.round(gigMixMetrics.tiers[2]?.gross ?? 0).toLocaleString()}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <NumberInputField
                label="Jobs/Mo"
                value={gigMixCalc.inspectionJobsPerMo}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, inspectionJobsPerMo: v }))}
                min={0}
                max={100}
                step={1}
              />
              <NumberInputField
                label="Avg $/Job"
                value={gigMixCalc.inspectionPayPerJob}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, inspectionPayPerJob: v }))}
                prefix="$"
                min={0}
                max={200}
                step={1}
              />
              <NumberInputField
                label="Hrs/Job"
                value={gigMixCalc.inspectionHoursPerJob}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, inspectionHoursPerJob: v }))}
                min={0}
                max={5}
                step={0.25}
              />
              <NumberInputField
                label="Mi/Job"
                value={gigMixCalc.inspectionMilesPerJob}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, inspectionMilesPerJob: v }))}
                suffix="mi"
                min={0}
                max={60}
                step={1}
              />
            </div>
          </div>

          {/* Tier 4: Skilled Local Tasks */}
          <div className="rounded-xl bg-topo-parchment border border-ink-border p-3.5 space-y-2.5">
            <div className="font-label-sm text-xs uppercase text-on-surface flex items-center justify-between">
              <span>04 · Skilled Local Tasks (TaskRabbit / Craigslist Direct)</span>
              <span className="font-mono text-primary">
                ${Math.round(gigMixMetrics.tiers[3]?.gross ?? 0).toLocaleString()}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <NumberInputField
                label="Jobs/Mo"
                value={gigMixCalc.skilledJobsPerMo}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, skilledJobsPerMo: v }))}
                min={0}
                max={40}
                step={1}
              />
              <NumberInputField
                label="Hrs/Job"
                value={gigMixCalc.skilledHoursPerJob}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, skilledHoursPerJob: v }))}
                min={0}
                max={10}
                step={0.5}
              />
              <NumberInputField
                label="Rate $/hr"
                value={gigMixCalc.skilledHourlyRate}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, skilledHourlyRate: v }))}
                prefix="$"
                min={0}
                max={150}
                step={2}
              />
              <NumberInputField
                label="Mi/Job"
                value={gigMixCalc.skilledMilesPerJob}
                onChange={(v) => setGigMixCalc((p) => ({ ...p, skilledMilesPerJob: v }))}
                suffix="mi"
                min={0}
                max={50}
                step={1}
              />
            </div>
          </div>

          <SliderField
            label="Instant Cashout / Platform Fee Drag"
            valueText={`${gigMixCalc.payoutFeePct}%`}
            min={0}
            max={10}
            step={0.5}
            value={gigMixCalc.payoutFeePct}
            onChange={(v) => setGigMixCalc((p) => ({ ...p, payoutFeePct: v }))}
          />
        </div>
      </div>

      {/* Right: Summary KPIs & Tier Breakdown */}
      <div className="lg:col-span-6 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="tactile-card rounded-xl p-4 bg-secondary-container/30">
            <span className="font-label-sm text-[10px] uppercase text-on-secondary-fixed-variant">
              Net Monthly Take-Home
            </span>
            <div className="font-kpi-lg text-kpi-lg text-secondary tabular-nums mt-1">
              ${Math.round(gigMixMetrics.monthlyNetDirect).toLocaleString()}/mo
            </div>
            <div className="text-xs text-on-surface-variant tabular-nums">
              ${Math.round(gigMixMetrics.grossMonthly).toLocaleString()} gross − $
              {gigMixMetrics.payoutFees.toFixed(0)} fees − $
              {gigMixMetrics.directFuelCost.toFixed(2)} fuel
            </div>
          </div>

          <div className="tactile-card rounded-xl p-4 bg-primary-fixed/35">
            <span className="font-label-sm text-[10px] uppercase text-on-primary-fixed-variant">
              True Net Hourly Yield
            </span>
            <div className="font-kpi-lg text-kpi-lg text-primary tabular-nums mt-1">
              ${gigMixMetrics.trueNetHourly.toFixed(2)}/hr
            </div>
            <div className="text-xs text-on-surface-variant tabular-nums">
              {gigMixMetrics.totalHours.toFixed(1)} hrs · {gigMixMetrics.totalMiles} work mi
            </div>
          </div>

          <div className="tactile-card rounded-xl p-4">
            <span className="font-label-sm text-[10px] uppercase text-on-surface-variant">
              Survival Floor Coverage
            </span>
            <div className="font-kpi-md text-kpi-md text-on-surface tabular-nums mt-1">
              {Math.round(gigMixMetrics.coveragePct)}%
            </div>
            <div className="text-xs text-on-surface-variant tabular-nums">
              {gigMixMetrics.monthlySurplusAfterCore >= 0 ? '+' : '-'}$
              {Math.abs(Math.round(gigMixMetrics.monthlySurplusAfterCore)).toLocaleString()} vs. $
              {Math.round(metrics.totalCoreSurvival).toLocaleString()} floor
            </div>
          </div>

          <div className="tactile-ink rounded-xl p-4">
            <span className="font-label-sm text-[10px] uppercase text-primary-fixed-dim">
              IRS $0.76/mi Tax Shield
            </span>
            <div className="font-kpi-md text-kpi-md tabular-nums mt-1">
              ${Math.round(gigMixMetrics.irsWriteOff).toLocaleString()}/mo
            </div>
            <div className="text-xs text-inverse-on-surface/75 tabular-nums">
              vs. ${gigMixMetrics.directFuelCost.toFixed(2)} gas @ {budget.mpg} MPG
            </div>
          </div>
        </div>

        <div className="tactile-card rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                Tier-by-Tier Yield Audit
              </span>
              <h4 className="font-headline-sm text-headline-sm text-on-surface">
                Where Your Highest Net $/hr Comes From
              </h4>
            </div>
            <button
              type="button"
              onClick={syncMixToBudget}
              className="tactile-pill px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-[11px] uppercase"
            >
              Sync to Budget Engine
            </button>
          </div>

          {syncedMsg && (
            <div className="rounded-lg bg-secondary-container/50 border border-secondary px-3 py-2 text-xs font-bold text-on-secondary-container">
              {syncedMsg}
            </div>
          )}

          <div className="space-y-2">
            {gigMixMetrics.tiers.map((tier) => (
              <div
                key={tier.id}
                className="rounded-xl bg-topo-parchment border border-ink-border p-3 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-extrabold text-on-surface">{tier.label}</div>
                  <div className="text-[11px] text-on-surface-variant tabular-nums">
                    {tier.hours.toFixed(1)} hrs · {tier.miles} mi · ${tier.fuelCost.toFixed(2)} fuel
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="font-mono font-extrabold text-secondary">
                    ${Math.round(tier.netDirect).toLocaleString()} net
                  </div>
                  <div className="font-mono text-[11px] font-bold text-primary">
                    ${tier.netHourly.toFixed(2)}/hr
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
