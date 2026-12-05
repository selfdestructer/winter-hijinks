import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CORRIDOR_STOPS } from '../../data/corridorStops';
import type { FuelPurchaseEntry, FuelPurpose, TankLevel } from '../../data/types';
import { NumberInputField } from './CalcControls';

const TANK_LEVELS: TankLevel[] = ['Full', '3/4', '1/2', '1/4', 'Empty'];

export const MileageTankCalc: React.FC = () => {
  const {
    budget,
    updateBudgetField,
    activeStop,
    mileageCalc,
    setMileageCalc,
    resetMileageCalc,
    mileageMetrics,
    setTaxCalc,
  } = useApp();

  const todayIso = new Date().toISOString().slice(0, 10);

  const [date, setDate] = useState(todayIso);
  const [location, setLocation] = useState(activeStop.name);
  const [stateCode, setStateCode] = useState(activeStop.stateCode.slice(0, 2));
  const [pricePerGal, setPricePerGal] = useState(budget.gasPrice);
  const [gallonsAdded, setGallonsAdded] = useState(11.0);
  const [tankBefore, setTankBefore] = useState<TankLevel>('Empty');
  const [tankAfter, setTankAfter] = useState<TankLevel>('Full');
  const [milesAtHalfTank, setMilesAtHalfTank] = useState<string>('175');
  const [milesAtQuarterTank, setMilesAtQuarterTank] = useState<string>('270');
  const [totalMilesDriven, setTotalMilesDriven] = useState<number>(345);
  const [purpose, setPurpose] = useState<FuelPurpose>('mixed');
  const [workMiles, setWorkMiles] = useState<number>(150);
  const [notes, setNotes] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((p) => (p === msg ? null : p)), 3000);
  };

  const previewCost = Math.max(0, pricePerGal) * Math.max(0, gallonsAdded);
  const previewMpg =
    gallonsAdded > 0 && totalMilesDriven > 0 ? totalMilesDriven / gallonsAdded : 0;
  const effectiveWorkMiles =
    purpose === 'work'
      ? totalMilesDriven
      : purpose === 'personal'
      ? 0
      : Math.min(totalMilesDriven, Math.max(0, workMiles));
  const effectivePersonalMiles = Math.max(0, totalMilesDriven - effectiveWorkMiles);

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const halfVal = parseFloat(milesAtHalfTank);
    const quarterVal = parseFloat(milesAtQuarterTank);
    const entry: FuelPurchaseEntry = {
      id: 'fuel-' + Date.now(),
      date: date || todayIso,
      location: location.trim() || activeStop.name,
      stateCode: stateCode.trim().toUpperCase().slice(0, 2) || 'PA',
      pricePerGal: Math.max(0, pricePerGal),
      gallonsAdded: Math.max(0, gallonsAdded),
      tankBefore,
      tankAfter,
      milesAtHalfTank: Number.isFinite(halfVal) && halfVal > 0 ? halfVal : undefined,
      milesAtQuarterTank:
        Number.isFinite(quarterVal) && quarterVal > 0 ? quarterVal : undefined,
      totalMilesDriven: Math.max(0, totalMilesDriven),
      purpose,
      workMiles: effectiveWorkMiles,
      notes: notes.trim(),
    };
    setMileageCalc((prev) => ({
      ...prev,
      currentTankLevel: tankAfter,
      entries: [entry, ...prev.entries],
    }));
    setNotes('');
    flash(
      `Recorded ${entry.gallonsAdded.toFixed(1)} gal @ $${entry.pricePerGal.toFixed(2)}/gal (${entry.location})`
    );
  };

  const handleRemoveEntry = (id: string) => {
    setMileageCalc((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => e.id !== id),
    }));
  };

  const syncToBudget = () => {
    if (mileageMetrics.measuredMpg > 0) {
      updateBudgetField('mpg', Math.min(55, Math.max(15, Math.round(mileageMetrics.measuredMpg))));
    }
    if (mileageMetrics.weightedAvgPricePerGal > 0) {
      updateBudgetField(
        'gasPrice',
        Number(mileageMetrics.weightedAvgPricePerGal.toFixed(2))
      );
    }
    flash(
      `Synced ${mileageMetrics.effectiveMpgForRange.toFixed(0)} MPG & $${mileageMetrics.weightedAvgPricePerGal.toFixed(2)}/gal avg to Budget!`
    );
  };

  const syncWorkToTax = () => {
    const workMi = Math.round(mileageMetrics.totalWorkMiles);
    setTaxCalc((prev) => ({ ...prev, h2Miles: workMi }));
    flash(`Synced ${workMi.toLocaleString()} logged work miles to 2026 Tax Calc!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Tank Gauge + Record Fuel Purchase Form */}
      <div className="lg:col-span-5 space-y-5">
        {/* Vehicle Tank Spec & Current Gauge Range */}
        <section className="tactile-card rounded-xl p-4 sm:p-5 space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                Tank Gauge &amp; Range Estimator
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
                Current Tank &amp; Miles-to-Empty
              </h3>
            </div>
            <button
              type="button"
              onClick={resetMileageCalc}
              className="tactile-pill px-2.5 py-1 rounded-lg bg-topo-parchment font-label-sm text-[10px] uppercase"
            >
              Reset
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <NumberInputField
              label="Tank Capacity (gal)"
              value={mileageCalc.tankCapacityGal}
              onChange={(v) =>
                setMileageCalc((p) => ({ ...p, tankCapacityGal: Math.max(5, v) }))
              }
              suffix="gal"
              min={5}
              max={45}
              step={0.5}
            />
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-on-surface-variant">
                Current Gauge Level
              </span>
              <div className="grid grid-cols-5 gap-1 bg-topo-parchment border-2 border-ink-border rounded-lg p-1">
                {TANK_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() =>
                      setMileageCalc((p) => ({ ...p, currentTankLevel: lvl }))
                    }
                    className={`py-1 rounded text-[10px] font-extrabold transition-colors ${
                      mileageCalc.currentTankLevel === lvl
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {lvl === 'Empty' ? 'E' : lvl === 'Full' ? 'F' : lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center bg-topo-parchment border border-ink-border rounded-xl p-3">
            <div>
              <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                Full Tank
              </div>
              <div className="font-kpi-md text-kpi-md text-on-surface tabular-nums">
                {Math.round(mileageMetrics.fullTankEstMiles)} mi
              </div>
            </div>
            <div>
              <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                1/2 Tank Mark
              </div>
              <div className="font-kpi-md text-kpi-md text-primary tabular-nums">
                {Math.round(
                  mileageMetrics.avgHalfTankMiles ?? mileageMetrics.halfTankEstMiles
                )}{' '}
                mi
              </div>
            </div>
            <div>
              <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                Left @ {mileageCalc.currentTankLevel}
              </div>
              <div className="font-kpi-md text-kpi-md text-secondary tabular-nums">
                ~{Math.round(mileageMetrics.estimatedMilesRemaining)} mi
              </div>
            </div>
          </div>
        </section>

        {/* Record Gas Purchase & Tank Mileage Form */}
        <section className="tactile-card rounded-xl p-4 sm:p-5 space-y-3.5">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-secondary">
              Log Fill-Up &amp; Tank Checkpoints
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
              Record Gas Purchase &amp; Miles Driven
            </h3>
          </div>

          <form onSubmit={handleAddEntry} className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Purchase Date
                </span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Jump-Fill Corridor Stop
                </span>
                <select
                  value=""
                  onChange={(e) => {
                    const st = CORRIDOR_STOPS.find((s) => s.id === e.target.value);
                    if (st) {
                      setLocation(st.name);
                      setStateCode(st.stateCode.slice(0, 2));
                      setPricePerGal(st.gasPriceNov2026);
                    }
                  }}
                  className="rounded-lg border-2 border-ink-border bg-surface-container-low px-2 py-1.5 text-xs font-semibold"
                >
                  <option value="">Select hub…</option>
                  {CORRIDOR_STOPS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (${s.gasPriceNov2026.toFixed(2)})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-12 gap-2.5">
              <label className="col-span-9 flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Station / City Purchased
                </span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Buc-ee's · Bastrop, TX"
                  className="rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-bold"
                />
              </label>
              <label className="col-span-3 flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface-variant">
                  State
                </span>
                <input
                  type="text"
                  maxLength={2}
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value.toUpperCase())}
                  className="rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono font-bold uppercase"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumberInputField
                label="Price Paid ($/gal)"
                value={pricePerGal}
                onChange={setPricePerGal}
                prefix="$"
                suffix="/gal"
                min={0.5}
                max={12}
                step={0.01}
              />
              <NumberInputField
                label="Gallons Added"
                value={gallonsAdded}
                onChange={setGallonsAdded}
                suffix="gal"
                min={0.1}
                max={50}
                step={0.1}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Tank Before Fill
                </span>
                <select
                  value={tankBefore}
                  onChange={(e) => setTankBefore(e.target.value as TankLevel)}
                  className="rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-bold"
                >
                  {TANK_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Tank After Fill
                </span>
                <select
                  value={tankAfter}
                  onChange={(e) => setTankAfter(e.target.value as TankLevel)}
                  className="rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-bold"
                >
                  {TANK_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Half Tank, Quarter Tank & Total Miles */}
            <div className="rounded-xl bg-topo-parchment border border-ink-border p-3 space-y-2.5">
              <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                Miles Driven Checkpoints (Half → Quarter → Empty / Refill)
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-on-surface-variant">
                    At 1/2 Tank
                  </span>
                  <input
                    type="number"
                    min="0"
                    placeholder="175"
                    value={milesAtHalfTank}
                    onChange={(e) => setMilesAtHalfTank(e.target.value)}
                    className="rounded-lg border border-ink-border bg-card-cream px-2 py-1 text-xs font-mono font-bold tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-on-surface-variant">
                    At 1/4 Tank
                  </span>
                  <input
                    type="number"
                    min="0"
                    placeholder="270"
                    value={milesAtQuarterTank}
                    onChange={(e) => setMilesAtQuarterTank(e.target.value)}
                    className="rounded-lg border border-ink-border bg-card-cream px-2 py-1 text-xs font-mono font-bold tabular-nums"
                  />
                </label>
                <NumberInputField
                  label="Total Mi"
                  value={totalMilesDriven}
                  onChange={setTotalMilesDriven}
                  min={0}
                  max={1200}
                  step={1}
                />
              </div>
            </div>

            {/* Work vs Personal Split */}
            <div className="rounded-xl bg-surface-container-low border border-ink-border p-3 space-y-2.5">
              <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                Were These Miles Driven for Work or Personal?
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'work', label: '100% Work' },
                    { id: 'mixed', label: 'Mixed Split' },
                    { id: 'personal', label: 'Non-Work' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPurpose(opt.id)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold border ${
                      purpose === opt.id
                        ? 'bg-canyon-ink text-inverse-on-surface border-ink-border'
                        : 'bg-card-cream text-on-surface-variant border-ink-border/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {purpose === 'mixed' && (
                <div className="grid grid-cols-2 gap-2 items-end">
                  <NumberInputField
                    label="Work / Biz Miles"
                    value={workMiles}
                    onChange={(v) => setWorkMiles(Math.min(totalMilesDriven, v))}
                    suffix="mi"
                    min={0}
                    max={totalMilesDriven}
                    step={1}
                  />
                  <div className="rounded-lg bg-topo-parchment border border-ink-border px-2.5 py-2 text-xs font-mono">
                    <span className="block text-[10px] text-on-surface-variant uppercase">
                      Personal / Non-Work
                    </span>
                    <strong className="text-on-surface tabular-nums">
                      {effectivePersonalMiles} mi
                    </strong>
                  </div>
                </div>
              )}
            </div>

            <input
              type="text"
              placeholder="Optional notes (highway speed, mountain grades, A/C, etc.)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-1.5 text-xs"
            />

            <div className="rounded-lg bg-secondary-container/35 border border-ink-border px-3 py-2 flex items-center justify-between text-xs font-mono">
              <span>
                Total: <strong>${previewCost.toFixed(2)}</strong>
              </span>
              <span>
                Tank MPG: <strong className="text-secondary">{previewMpg.toFixed(1)}</strong>
              </span>
              <span>
                Work: <strong className="text-primary">{effectiveWorkMiles} mi</strong>
              </span>
            </div>

            <button
              type="submit"
              className="w-full tactile-pill py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md uppercase"
            >
              + Add Fuel &amp; Tank Mileage Record
            </button>
          </form>
        </section>
      </div>

      {/* Right: Aggregate Stats, Sync Bridges & Fill-Up History */}
      <div className="lg:col-span-7 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="tactile-card rounded-xl p-3.5 bg-secondary-container/25">
            <span className="font-label-sm text-[10px] uppercase text-on-secondary-fixed-variant">
              Measured Real MPG
            </span>
            <div className="font-kpi-md text-kpi-md text-secondary tabular-nums mt-1">
              {mileageMetrics.measuredMpg > 0
                ? `${mileageMetrics.measuredMpg.toFixed(1)} MPG`
                : 'N/A'}
            </div>
            <div className="text-[10px] text-on-surface-variant tabular-nums">
              ${mileageMetrics.avgCostPerMile.toFixed(3)}/mi avg
            </div>
          </div>

          <div className="tactile-card rounded-xl p-3.5">
            <span className="font-label-sm text-[10px] uppercase text-on-surface-variant">
              Total Miles Logged
            </span>
            <div className="font-kpi-md text-kpi-md text-on-surface tabular-nums mt-1">
              {mileageMetrics.totalMilesDriven.toLocaleString()} mi
            </div>
            <div className="text-[10px] text-on-surface-variant tabular-nums">
              {mileageMetrics.totalGallons.toFixed(1)} gal · $
              {mileageMetrics.totalFuelSpent.toFixed(2)}
            </div>
          </div>

          <div className="tactile-card rounded-xl p-3.5 bg-primary-fixed/35">
            <span className="font-label-sm text-[10px] uppercase text-on-primary-fixed-variant">
              Work vs. Non-Work
            </span>
            <div className="font-kpi-md text-kpi-md text-primary tabular-nums mt-1">
              {mileageMetrics.totalWorkMiles.toLocaleString()} /{' '}
              {mileageMetrics.totalPersonalMiles.toLocaleString()}
            </div>
            <div className="text-[10px] text-on-surface-variant tabular-nums">
              {mileageMetrics.workSharePct.toFixed(0)}% work share
            </div>
          </div>

          <div className="tactile-ink rounded-xl p-3.5">
            <span className="font-label-sm text-[10px] uppercase text-primary-fixed-dim">
              IRS H2 Write-Off
            </span>
            <div className="font-kpi-md text-kpi-md tabular-nums mt-1">
              ${mileageMetrics.totalIrsWriteOff.toFixed(2)}
            </div>
            <div className="text-[10px] text-inverse-on-surface/75 tabular-nums">
              Avg ${mileageMetrics.weightedAvgPricePerGal.toFixed(2)}/gal paid
            </div>
          </div>
        </div>

        {/* Sync Actions Bar */}
        <div className="tactile-parchment rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-on-surface">
            Bridge measured MPG, gas $/gal &amp; work miles across the site:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={syncToBudget}
              className="tactile-pill px-3 py-1.5 rounded-lg bg-secondary text-on-secondary font-label-sm text-[11px] uppercase"
            >
              Sync MPG &amp; $/gal to Budget
            </button>
            <button
              type="button"
              onClick={syncWorkToTax}
              className="tactile-pill px-3 py-1.5 rounded-lg bg-canyon-ink text-inverse-on-surface font-label-sm text-[11px] uppercase"
            >
              Sync Work Mi to 2026 Tax
            </button>
          </div>
        </div>

        {notice && (
          <div className="rounded-xl bg-secondary-container border-2 border-secondary px-4 py-2 text-xs font-bold text-on-secondary-container">
            {notice}
          </div>
        )}

        {/* Tank Checkpoints & Purchase History */}
        <div className="tactile-card rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                Fill-Up &amp; Tank Checkpoint Ledger ({mileageMetrics.entries.length})
              </span>
              <h4 className="font-headline-sm text-headline-sm text-on-surface">
                Gas Purchases, 1/2 &amp; 1/4 Tank Runs
              </h4>
            </div>
          </div>

          <div className="space-y-3">
            {mileageMetrics.entries.map((item) => {
              const e = item.entry;
              return (
                <div
                  key={e.id}
                  className="rounded-xl bg-topo-parchment border-2 border-ink-border p-3.5 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[11px] font-bold text-primary">
                        {e.date} · {e.stateCode} · {e.tankBefore} → {e.tankAfter}
                      </div>
                      <div className="font-extrabold text-sm text-on-surface">
                        {e.location}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-mono text-[11px] font-bold tabular-nums">
                        {item.measuredMpg.toFixed(1)} MPG
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEntry(e.id)}
                        className="p-1 text-on-surface-variant hover:text-tertiary"
                        title="Remove fill-up entry"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-card-cream border border-ink-border/40 rounded-lg p-2.5 font-mono tabular-nums">
                    <div>
                      <span className="block text-[10px] text-on-surface-variant uppercase">
                        Fuel Bought
                      </span>
                      <strong>
                        {e.gallonsAdded.toFixed(1)} gal @ ${e.pricePerGal.toFixed(2)} = $
                        {item.purchaseCost.toFixed(2)}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[10px] text-on-surface-variant uppercase">
                        Tank Checkpoints
                      </span>
                      <strong>
                        {item.firstHalfMiles !== null ? `½:${item.firstHalfMiles} ` : ''}
                        {e.milesAtQuarterTank ? `¼:${e.milesAtQuarterTank} ` : ''}
                        Total:{e.totalMilesDriven}mi
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[10px] text-on-surface-variant uppercase">
                        Work / Personal
                      </span>
                      <strong>
                        {item.workMiles}w / {item.personalMiles}p ({e.purpose})
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[10px] text-on-surface-variant uppercase">
                        IRS Write-Off
                      </span>
                      <strong className="text-secondary">
                        ${item.irsWriteOff.toFixed(2)}
                      </strong>
                    </div>
                  </div>

                  {e.notes && (
                    <p className="text-[11px] text-on-surface-variant italic">
                      {e.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
