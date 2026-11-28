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
import { useApp } from '../context/AppContext';
import { STATE_TAX_RULES } from '../data/checklist';

type CalcTab = 'survival' | 'daily' | 'tax' | 'lodging';

interface StateStopInput {
  id: string;
  stateCode: string;
  daysWorked: number;
  grossEarned: number;
}

const ALL_STATE_OPTIONS = [
  'TX', 'FL', 'TN', 'NV', 'GA', 'IL', 'LA', 'AZ', 'NC', 'SC', 'VA', 'PA', 'NY', 'OH', 'MI', 'CO', 'NM', 'CA',
];

function getStateVerdict(code: string, days: number, gross: number, totalGross: number) {
  if (['TX', 'FL', 'TN', 'NV'].includes(code)) {
    return {
      tier: '0% Wage Tax',
      color: 'bg-secondary-container text-on-secondary-container',
      verdict: 'Zero state individual wage income tax return required.',
    };
  }
  if (code === 'GA') {
    const pct = totalGross > 0 ? (gross / totalGross) * 100 : 0;
    const triggered = gross > 5000 || pct > 5;
    return {
      tier: 'Buffer State',
      color: triggered
        ? 'bg-tertiary-fixed text-on-tertiary-fixed'
        : 'bg-primary-fixed text-on-primary-fixed',
      verdict: triggered
        ? `Exceeds GA buffer ($5,000 or 5% — currently ${pct.toFixed(1)}%). Expect GA nonresident return.`
        : `Safe under GA buffer ($5,000 and 5% — currently ${pct.toFixed(1)}%).`,
    };
  }
  if (code === 'IL' || code === 'LA') {
    const triggered = days > 30;
    return {
      tier: 'Buffer State',
      color: triggered
        ? 'bg-tertiary-fixed text-on-tertiary-fixed'
        : 'bg-primary-fixed text-on-primary-fixed',
      verdict: triggered
        ? `Over 30-day ${code} statutory threshold (${days} days). Nonresident return applies.`
        : `Safe under ${code} 30-day statutory buffer (${days}/30 days).`,
    };
  }
  if (STATE_TAX_RULES.oneDayTrigger.includes(code)) {
    return {
      tier: '1-Day Trigger',
      color: 'bg-tertiary-fixed text-on-tertiary-fixed',
      verdict:
        days > 0 && gross > 0
          ? `1-day filing trigger in ${code}! Batch into a multi-week hub or keep apps offline on transit hops.`
          : `Zero work logged in ${code} — pure sightseeing transit (no return triggered).`,
    };
  }
  return {
    tier: 'Check State Rule',
    color: 'bg-topo-parchment text-on-surface',
    verdict: 'Verify nonresident threshold for this state before working.',
  };
}

export const CalculatorsPage: React.FC = () => {
  const {
    budget,
    updateBudgetField,
    resetBudget,
    includePupsInCore,
    setIncludePupsInCore,
    dailyBlocks,
    setDailyBlocks,
    resetDailyBlocks,
    crew,
    metrics,
  } = useApp();

  const [activeTab, setActiveTab] = useState<CalcTab>('survival');
  const [activePreset, setActivePreset] = useState<string>('tumbling');

  // Daily Stack state
  const [blockFilter, setBlockFilter] = useState<'all' | 'high-yield' | 'steady'>('all');
  const [costBasis, setCostBasis] = useState<'direct' | 'benchmark'>('direct');

  // Tax & Split-Year Mileage state
  const [h1Miles, setH1Miles] = useState<number>(850);
  const [h2Miles, setH2Miles] = useState<number>(1650);
  const [otherScheduleC, setOtherScheduleC] = useState<number>(480);
  const [gross1099Annual, setGross1099Annual] = useState<number>(14500);
  const [stateStops, setStateStops] = useState<StateStopInput[]>([
    { id: 'st-1', stateCode: 'TX', daysWorked: 12, grossEarned: 2600 },
    { id: 'st-2', stateCode: 'GA', daysWorked: 3, grossEarned: 600 },
    { id: 'st-3', stateCode: 'AZ', daysWorked: 22, grossEarned: 4800 },
  ]);

  // Lodging & TrustedHousesitters state
  const [expectedSits, setExpectedSits] = useState<number>(8);
  const [use30Discount, setUse30Discount] = useState<boolean>(false);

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
      updateBudgetField('lodging', 30); // $180 / 6-month winter season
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

  // Recharts Data for Calc 1
  const donutData = useMemo(
    () => [
      {
        name: 'Driving (Gas+Ins)',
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
        name: 'Impulse & Fun',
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

  // Dollar distribution percentages (Stitch 5-segment horizontal stacked bar)
  const distSegments = useMemo(() => {
    const inc = Math.max(1, budget.income);
    const fuelInsPct = Math.min(
      100,
      Math.round(((metrics.monthlyFuel + budget.insurance + budget.maintReserve) / inc) * 100)
    );
    const livingPct = Math.min(
      100,
      Math.round(((budget.food + budget.phoneData + budget.laundry + budget.lodging) / inc) * 100)
    );
    const pupPct = includePupsInCore
      ? Math.min(100, Math.round((metrics.pupMonthlyTotal / inc) * 100))
      : 0;
    const funPct = Math.min(100, Math.round((metrics.totalFunAndImpulse / inc) * 100));
    const surplusPct = Math.max(0, 100 - fuelInsPct - livingPct - pupPct - funPct);
    return { fuelInsPct, livingPct, pupPct, funPct, surplusPct };
  }, [budget, metrics, includePupsInCore]);

  // Calc 3 Derived Tax Numbers
  const h1Deduction = h1Miles * 0.725;
  const h2Deduction = h2Miles * 0.76;
  const totalMileageDeduction = h1Deduction + h2Deduction;
  const actualPumpForBizMiles = (h1Miles + h2Miles) * metrics.fuelPerMile;
  const netScheduleC = Math.max(0, gross1099Annual - totalMileageDeduction - otherScheduleC);
  const seTaxableBase = netScheduleC * 0.9235;
  const estimatedSeTax = netScheduleC >= 400 ? seTaxableBase * 0.153 : 0;
  const totalStateGross = stateStops.reduce((acc, s) => acc + s.grossEarned, 0);

  // Calc 4 TrustedHousesitters Math
  const mult = use30Discount ? 0.7 : 1.0;
  const thBasic = Math.round(129 * mult + expectedSits * 12);
  const thStandard = Math.round(169 * mult + expectedSits * 12);
  const thPremium = Math.round(259 * mult);
  const bestTier =
    thPremium <= thBasic && thPremium <= thStandard
      ? 'Premium ($0 sit fees)'
      : thBasic <= thStandard
      ? 'Basic + $12/sit'
      : 'Standard + $12/sit';

  // Daily Block Handlers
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

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header & 4-Calculator Pill Switcher */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Synced Live Engine · {budget.mpg} MPG · ${budget.gasPrice.toFixed(2)}/gal · ${budget.insurance}/mo Ins
            </span>
            <h2 className="font-headline-lg-mobile sm:font-headline-lg text-headline-lg-mobile sm:text-headline-lg text-on-surface">
              Interactive Road-Trip Calculators
            </h2>
          </div>
          <button
            type="button"
            onClick={resetBudget}
            className="tactile-pill px-3 py-1.5 rounded-lg bg-topo-parchment font-label-sm text-label-sm uppercase text-on-surface"
          >
            Reset Defaults
          </button>
        </div>

        {/* 4 Calculator Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-topo-parchment p-1.5 rounded-xl border-2 border-ink-border shadow-tactile-sm">
          {[
            { id: 'survival' as CalcTab, label: '1. Survival & Firewall', icon: 'account_balance_wallet' },
            { id: 'daily' as CalcTab, label: '2. Daily Stack Builder', icon: 'view_module' },
            { id: 'tax' as CalcTab, label: '3. 2026 Tax & States', icon: 'gavel' },
            { id: 'lodging' as CalcTab, label: '4. Lodging & House-Sits', icon: 'home_work' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 px-2.5 rounded-lg font-label-sm text-label-sm uppercase flex items-center justify-center gap-1.5 transition-all ${
                  active
                    ? 'bg-canyon-ink text-inverse-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-card-cream/60'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* CALCULATOR 1: CORE SURVIVAL + TWO PUPS VS. PUMP IMPULSE FIREWALL      */}
      {/* ===================================================================== */}
      {activeTab === 'survival' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Sliders & Presets */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Lodging Mode Preset Toggle Pills */}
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
                    Solo Tumbling-Rock Cashflow Engine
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

              <div className="grid grid-cols-2 gap-3">
                <SliderField
                  label="Vehicle MPG"
                  valueText={`${budget.mpg} mpg`}
                  min={15}
                  max={55}
                  step={1}
                  value={budget.mpg}
                  onChange={(v) => updateBudgetField('mpg', v)}
                />
                <SliderField
                  label="Gas ($/gal)"
                  valueText={`$${budget.gasPrice.toFixed(2)}`}
                  min={2.5}
                  max={6.0}
                  step={0.01}
                  value={budget.gasPrice}
                  onChange={(v) => updateBudgetField('gasPrice', v)}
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
                  onChange={(v) => updateBudgetField('lodging', v)}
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

            {/* Bucket B: Pump Impulse Firewall Card (Exact Stitch Leak Prevention Design) */}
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
                label="Avg Unplanned Spend/Stop (Honeybun/Dog/Coffee)"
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

              <div className="bg-secondary-container/50 border border-ink-border rounded-lg p-3 grid grid-cols-3 gap-2">
                <div className="flex flex-col min-w-0">
                  <span className="font-label-sm text-label-sm uppercase text-on-secondary-fixed-variant truncate">
                    Weekly Leak
                  </span>
                  <span className="font-kpi-md text-kpi-md text-tertiary tabular-nums truncate">
                    ${metrics.weeklyImpulseLeak.toFixed(0)}
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-sm text-label-sm uppercase text-on-secondary-fixed-variant truncate">
                    12-Wk Saved
                  </span>
                  <span className="font-kpi-md text-kpi-md text-secondary tabular-nums truncate">
                    ${Math.round(metrics.twelveWkImpulseSaved).toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-sm text-label-sm uppercase text-on-secondary-fixed-variant truncate">
                    Annualized
                  </span>
                  <span className="font-kpi-md text-kpi-md text-on-surface tabular-nums truncate">
                    ${Math.round(metrics.annualImpulseSaved).toLocaleString()}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Live Readouts, Stitch Micro-Charts & Recharts */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* 2x2 Summary KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="tactile-card rounded-xl p-4 bg-secondary-container/25">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm uppercase text-on-secondary-fixed-variant">
                    Total Core Survival Floor
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-canyon-ink text-primary-fixed-dim font-label-sm text-label-sm tabular-nums">
                    {metrics.workdaysToBreakEven.toFixed(1)} workdays/mo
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
                  Net after impulse &amp; fun:{' '}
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

            {/* Stitch Inline 12-Week Trajectory Bar Card */}
            <section className="tactile-card rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                    12-Week Winter Run Trajectory
                  </span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    3-Month Cash Reserve + Firewall Savings
                  </h3>
                </div>
                <span className="font-kpi-md text-kpi-md text-secondary tabular-nums">
                  {metrics.netAfterPersonal >= 0 ? '+' : '-'}$
                  {Math.abs(
                    Math.round(metrics.netAfterPersonal * 3 + metrics.twelveWkImpulseSaved)
                  ).toLocaleString()}
                </span>
              </div>

              <div className="w-full bg-topo-parchment border border-ink-border rounded-lg p-3">
                <svg
                  aria-label="12-Week Reserve Climb Chart"
                  className="w-full h-16 overflow-visible"
                  viewBox="0 0 280 64"
                >
                  {Array.from({ length: 12 }).map((_, i) => {
                    const h = 10 + i * 4.4;
                    const fill =
                      i < 3
                        ? '#d6cbb8'
                        : i < 6
                        ? '#bd5621'
                        : i < 9
                        ? '#9d3e07'
                        : '#3a684d';
                    return (
                      <rect
                        key={i}
                        x={i * 24}
                        y={60 - h}
                        width={16}
                        height={h}
                        rx={2}
                        fill={fill}
                      />
                    );
                  })}
                </svg>
                <div className="flex justify-between items-center mt-1.5 font-label-sm text-[10px] uppercase text-on-surface-variant">
                  <span>WK 1 · BUCKS CO. EXIT</span>
                  <span>WK 6 · TEXAS / TUCSON</span>
                  <span className="text-secondary">WK 12 · RESERVE + FIREWALL</span>
                </div>
              </div>
            </section>

            {/* Stitch 5-Segment Dollar Distribution Card */}
            <section className="tactile-parchment rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                    Monthly Dollar Distribution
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
                <LegendDot color="bg-tertiary" label="Impulse & Fun" pct={distSegments.funPct} />
              </div>
            </section>

            {/* Recharts Pair: Donut Breakdown + 4-Scenario Comparison */}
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
                      <Tooltip formatter={(val: number) => `${val >= 0 ? '+' : '-'}$${Math.abs(val).toLocaleString()}/mo`} />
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
      )}

      {/* ===================================================================== */}
      {/* CALCULATOR 2: EDITABLE DAILY STACKED WORKDAY BUILDER (STITCH 5-BLOCK) */}
      {/* ===================================================================== */}
      {activeTab === 'daily' && (
        <div className="flex flex-col gap-5">
          {/* Header Strip & Filters (Modeled on 5_block_stack_mobile.html) */}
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
                  Full Benchmark ($0.38/mi)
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
            </div>
            <div>
              <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                Daily Net Cash Flow
              </span>
              <div className="font-kpi-md text-kpi-md text-secondary tabular-nums">
                $
                {(costBasis === 'direct'
                  ? metrics.dailyNetDirect
                  : metrics.dailyNetBenchmark
                ).toFixed(2)}
                <span className="text-xs font-bold text-on-surface-variant ml-1">
                  ($
                  {(
                    (costBasis === 'direct'
                      ? metrics.dailyNetDirect
                      : metrics.dailyNetBenchmark) / Math.max(0.5, metrics.dailyHours)
                  ).toFixed(2)}
                  /hr)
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
                Allocating ${budget.insurance}/mo ÷ 20 days
              </div>
            </div>
            <div>
              <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                IRS H2 Write-Off ($0.76/mi)
              </span>
              <div className="font-kpi-md text-kpi-md text-on-surface tabular-nums">
                ${(metrics.dailyMiles * 0.76).toFixed(2)}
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
                  block.miles * (costBasis === 'direct' ? metrics.fuelPerMile : 0.38);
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

                    {/* Editable Inputs */}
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
      )}

      {/* ===================================================================== */}
      {/* CALCULATOR 3: 2026 SPLIT MILEAGE, SE TAX & MULTI-STATE CHECKER        */}
      {/* ===================================================================== */}
      {activeTab === 'tax' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 tactile-card rounded-xl p-5 space-y-4">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                2026 Rare Split-Year IRS Rules
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
                Schedule C Mileage &amp; Self-Employment Tax
              </h3>
            </div>

            <SliderField
              label="H1 2026 Business Miles (Jan–Jun @ 72.5¢)"
              valueText={`${h1Miles.toLocaleString()} mi`}
              min={0}
              max={10000}
              step={50}
              value={h1Miles}
              onChange={setH1Miles}
            />
            <SliderField
              label="H2 2026 Business Miles (Jul–Dec @ 76.0¢)"
              valueText={`${h2Miles.toLocaleString()} mi`}
              min={0}
              max={10000}
              step={50}
              value={h2Miles}
              onChange={setH2Miles}
            />
            <SliderField
              label="Annual 1099 Gross Earnings"
              valueText={`$${gross1099Annual.toLocaleString()}`}
              min={0}
              max={60000}
              step={250}
              value={gross1099Annual}
              onChange={setGross1099Annual}
            />
            <SliderField
              label="Other Schedule C Ops (Phone %, Routing, Fees)"
              valueText={`$${otherScheduleC.toLocaleString()}`}
              min={0}
              max={5000}
              step={40}
              value={otherScheduleC}
              onChange={setOtherScheduleC}
            />

            <div className="tactile-parchment rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span>IRS Mileage Deduction (H1 + H2)</span>
                <strong className="text-secondary tabular-nums">
                  ${totalMileageDeduction.toFixed(2)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Actual {budget.mpg} MPG Pump Cost for Those Miles</span>
                <strong className="tabular-nums">${actualPumpForBizMiles.toFixed(2)}</strong>
              </div>
              <div className="flex justify-between border-t border-ink-border/30 pt-2">
                <span>Estimated Net Schedule C Profit</span>
                <strong className="tabular-nums">${Math.round(netScheduleC).toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span>Est. 15.3% Self-Employment Tax</span>
                <strong className="text-primary tabular-nums">
                  ${Math.round(estimatedSeTax).toLocaleString()}
                </strong>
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
                • <strong>Schedule SE</strong> still kicks in at <strong>$400 net profit</strong> even without a 1099!
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 tactile-card rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-label-sm text-label-sm uppercase text-primary">
                  Multi-State Stop Builder
                </span>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Check Nonresident Filing Triggers Before You Work
                </h3>
              </div>
              <button
                type="button"
                onClick={() =>
                  setStateStops((prev) => [
                    ...prev,
                    { id: 'st-' + Date.now(), stateCode: 'NC', daysWorked: 1, grossEarned: 200 },
                  ])
                }
                className="tactile-pill px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm uppercase"
              >
                + Add State
              </button>
            </div>

            <div className="space-y-3">
              {stateStops.map((st) => {
                const v = getStateVerdict(
                  st.stateCode,
                  st.daysWorked,
                  st.grossEarned,
                  totalStateGross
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
                            setStateStops((prev) =>
                              prev.map((item) =>
                                item.id === st.id
                                  ? { ...item, stateCode: e.target.value }
                                  : item
                              )
                            )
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
                            setStateStops((prev) =>
                              prev.map((item) =>
                                item.id === st.id
                                  ? { ...item, daysWorked: Math.max(0, Number(e.target.value) || 0) }
                                  : item
                              )
                            )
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
                            setStateStops((prev) =>
                              prev.map((item) =>
                                item.id === st.id
                                  ? { ...item, grossEarned: Math.max(0, Number(e.target.value) || 0) }
                                  : item
                              )
                            )
                          }
                          className="rounded-lg border-2 border-ink-border bg-card-cream px-2 py-1.5 text-xs font-extrabold tabular-nums"
                        />
                      </label>

                      <div className="col-span-1 sm:col-span-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setStateStops((prev) => prev.filter((item) => item.id !== st.id))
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
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CALCULATOR 4: LODGING ARBITRAGE & TRUSTEDHOUSESITTERS BREAKEVEN       */}
      {/* ===================================================================== */}
      {activeTab === 'lodging' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* TrustedHousesitters Exact Breakeven */}
          <div className="lg:col-span-5 tactile-card rounded-xl p-5 space-y-4">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                Late-2025/2026 Fee Math
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mt-0.5">
                TrustedHousesitters Breakeven Calculator
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Basic ($129/yr) &amp; Standard ($169/yr) now add a <strong>$12 booking fee per sit</strong>. Premium ($259/yr) removes booking fees &amp; adds sit-cancellation protection.
              </p>
            </div>

            <SliderField
              label="Expected Confirmed Sits This Year"
              valueText={`${expectedSits} sits`}
              min={1}
              max={15}
              step={1}
              value={expectedSits}
              onChange={setExpectedSits}
            />

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-topo-parchment border border-ink-border cursor-pointer text-xs font-bold">
              <input
                type="checkbox"
                checked={use30Discount}
                onChange={(e) => setUse30Discount(e.target.checked)}
                className="accent-primary w-4 h-4"
              />
              Apply 30% Signup Discount (Shifts Premium breakeven from 8 sits → 6 sits!)
            </label>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-surface-container-low border border-ink-border p-3 text-center">
                <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                  Basic
                </div>
                <div className="font-kpi-md text-kpi-md tabular-nums mt-1">${thBasic}</div>
                <div className="text-[10px] text-on-surface-variant">+$12/sit</div>
              </div>
              <div className="rounded-xl bg-surface-container-low border border-ink-border p-3 text-center">
                <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                  Standard
                </div>
                <div className="font-kpi-md text-kpi-md tabular-nums mt-1">${thStandard}</div>
                <div className="text-[10px] text-on-surface-variant">+$12/sit</div>
              </div>
              <div className="rounded-xl bg-secondary-container border-2 border-ink-border p-3 text-center">
                <div className="font-label-sm text-[10px] uppercase text-on-secondary-container">
                  Premium
                </div>
                <div className="font-kpi-md text-kpi-md text-on-secondary-container tabular-nums mt-1">
                  ${thPremium}
                </div>
                <div className="text-[10px] text-on-secondary-container">$0/sit fee</div>
              </div>
            </div>

            <div className="tactile-ink rounded-xl p-3.5 text-xs space-y-1">
              <div className="font-label-sm uppercase text-primary-fixed-dim">
                Best Value at {expectedSits} Sits: {bestTier}
              </div>
              <p className="text-inverse-on-surface/85">
                Pair with <strong>House Sitters America ($49/yr, $0 booking fees)</strong>. Note: when traveling with {crew.pupOneName} &amp; {crew.pupTwoName}, filter specifically for homeowners who welcome visiting sitter dogs!
              </p>
            </div>
          </div>

          {/* 3-Month Lodging Comparator with Two-Pups Suitability */}
          <div className="lg:col-span-7 tactile-card rounded-xl p-5 space-y-4">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                90-Day Winter Cost Comparison
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Lodging Arbitrage &amp; Two-Pups Compatibility
              </h3>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  mode: 'Equipped Car / Public-Land Camping',
                  cost3mo: '$0',
                  pupBadge: '10/10 Pup Freedom',
                  detail: 'Zero rent baseline. Pair with 12V heated blanket (cold nights), window mesh screens, and mild 64–72°F southern winter climates.',
                },
                {
                  mode: 'BLM LTVA Pass (Quartzsite / Yuma, AZ)',
                  cost3mo: '$180 full season',
                  pupBadge: '10/10 Desert Paradise',
                  detail: 'Confirmed $180 for Sept 15–Apr 15 (or $40/14 days) incl. water, trash & dump access. Unbeatable value & space for two pups.',
                },
                {
                  mode: 'RV Park Full Hookups (Quartzsite / TX / Tucson)',
                  cost3mo: '$1,200–$2,475',
                  pupBadge: '9/10 Easy & Hookups',
                  detail: 'Winter 2026–2027 medians: Quartzsite $400/mo, TX central/coastal $500–$650/mo, Yuma $713/mo, Tucson $825/mo (vs. Phoenix peak $1,180–$1,450).',
                },
                {
                  mode: 'House & Pet Sitting (THS + House Sitters America)',
                  cost3mo: '$210–$308/yr',
                  pupBadge: 'Filter "Bring Own Dogs"',
                  detail: 'Full kitchen & private residential Wi-Fi (gold for Prolific/AI). Confirm upfront that host welcomes visiting dogs.',
                },
                {
                  mode: 'Extended-Stay Motels (WoodSpring / ESA)',
                  cost3mo: '$2,700–$3,600',
                  pupBadge: 'Watch Pet Fees ($25–$100)',
                  detail: 'WoodSpring 34% off 7+ nights / 44% off 28+ nights; ESA up to 60% off 60+ nights. Call front desk directly; skip Miami ($2,100–$2,700/mo).',
                },
                {
                  mode: 'CoolWorks Winter Housing / Workaway',
                  cost3mo: '~$250/mo or 25hr/wk',
                  pupBadge: 'Verify Pet Policy',
                  detail: 'CoolWorks resorts (~$125/pay period room+utils); Workaway ($69/yr, 25 hr/wk trade — save for slow sightseeing weeks, not peak earning hubs).',
                },
              ].map((row) => (
                <div
                  key={row.mode}
                  className="rounded-xl bg-topo-parchment border-2 border-ink-border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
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
                  <div className="shrink-0 sm:text-right">
                    <div className="font-kpi-md text-kpi-md text-primary tabular-nums">
                      {row.cost3mo}
                    </div>
                    <div className="text-[10px] font-bold uppercase text-on-surface-variant">
                      3-Mo / Season Est.
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* Reusable Tactile Slider Field */
const SliderField: React.FC<{
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
  tone?: 'ochre' | 'sage';
}> = ({ label, valueText, min, max, step, value, onChange, tone = 'ochre' }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs font-semibold text-on-surface-variant truncate">
        {label}
      </label>
      <span className="font-label-sm text-label-sm text-on-surface tabular-nums bg-topo-parchment border border-ink-border/40 px-2 py-0.5 rounded shrink-0">
        {valueText}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={`stitch-slider ${tone === 'sage' ? 'sage' : ''}`}
    />
  </div>
);

const LegendDot: React.FC<{ color: string; label: string; pct: number }> = ({
  color,
  label,
  pct,
}) => (
  <div className="flex items-center justify-between gap-1 bg-card-cream/70 rounded-lg px-2 py-1 border border-ink-border/25">
    <span className="inline-flex items-center gap-1.5 truncate">
      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${color}`} />
      <span className="truncate font-semibold text-on-surface">{label}</span>
    </span>
    <span className="font-mono font-bold tabular-nums">{pct}%</span>
  </div>
);
