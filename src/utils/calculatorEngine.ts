import { CORRIDOR_STOPS } from '../data/corridorStops';
import { STATE_TAX_RULES } from '../data/checklist';
import { DEFAULT_DAILY_BLOCKS } from '../data/platforms';
import type {
  BudgetState,
  CalculatorId,
  CalculatorSnapshot,
  CorridorCalcState,
  CorridorStop,
  DailyBlock,
  FuelPurchaseEntry,
  GigMixCalcState,
  LodgingCalcState,
  LodgingModeId,
  MileageCalcState,
  PublishedCalculatorBridge,
  PublishedCalculatorSummary,
  TankLevel,
  TaxCalcState,
} from '../data/types';

export const IRS_MILEAGE_RATE_2026_H1 = 0.725;
export const IRS_MILEAGE_RATE_2026_H2 = 0.76;
export const LEGACY_BENCHMARK_PER_MILE = 0.38;
export const STANDARD_DEDUCTION_SINGLE_2026 = 16100;

export const DEFAULT_BUDGET: BudgetState = {
  income: 1800,
  mpg: 30,
  gasPrice: 3.59,
  transitMiles: 350,
  localMiles: 250,
  insurance: 150,
  maintReserve: 0,
  lodging: 0,
  food: 250,
  phoneData: 65,
  laundry: 40,
  pupFoodTreats: 95,
  pupVetReserve: 35,
  pupGearCare: 20,
  fuelStopsPerWeek: 6,
  unplannedSpendPerStop: 14,
  firewallCapPerStop: 4,
  sightseeingFun: 100,
  souvenirs: 50,
};

export const DEFAULT_TAX_CALC: TaxCalcState = {
  h1Miles: 850,
  h2Miles: 1650,
  otherScheduleC: 480,
  gross1099Annual: 14500,
  stateStops: [
    { id: 'st-1', stateCode: 'TX', daysWorked: 12, grossEarned: 2600 },
    { id: 'st-2', stateCode: 'GA', daysWorked: 3, grossEarned: 600 },
    { id: 'st-3', stateCode: 'AZ', daysWorked: 22, grossEarned: 4800 },
  ],
};

export const DEFAULT_LODGING_CALC: LodgingCalcState = {
  expectedSits: 8,
  use30Discount: false,
  stayDays: 90,
  motelNightlyRate: 85,
  motelDiscountPct: 44,
  motelPetFee: 50,
  rvMonthlyRate: 650,
  selectedMode: 'car-camp',
};

export const DEFAULT_CORRIDOR_CALC: CorridorCalcState = {
  originStopId: 'bucks-county-pa',
  destStopId: 'quartzsite-yuma-az',
  roundTrip: false,
  startingSavings: 2400,
  tripWeeks: 12,
  detourPct: 10,
  backhaulPerLeg: 85,
  workdaysPerWeek: 2,
};

export const DEFAULT_GIG_MIX_CALC: GigMixCalcState = {
  anchorShiftsPerMo: 4,
  anchorHoursPerShift: 7.5,
  anchorHourlyRate: 21,
  anchorMilesPerShift: 12,
  remoteHoursPerMo: 18,
  remoteHourlyRate: 30,
  inspectionJobsPerMo: 10,
  inspectionPayPerJob: 22,
  inspectionHoursPerJob: 0.5,
  inspectionMilesPerJob: 8,
  skilledJobsPerMo: 2,
  skilledHoursPerJob: 2.5,
  skilledHourlyRate: 45,
  skilledMilesPerJob: 10,
  payoutFeePct: 1,
};

export const DEFAULT_MILEAGE_CALC: MileageCalcState = {
  tankCapacityGal: 13.5,
  currentTankLevel: '3/4',
  entries: [
    {
      id: 'fuel-bucks-01',
      date: '2026-11-29',
      location: 'Wawa · Doylestown, PA',
      stateCode: 'PA',
      pricePerGal: 3.59,
      gallonsAdded: 11.4,
      tankBefore: 'Empty',
      tankAfter: 'Full',
      milesAtHalfTank: 182,
      milesAtQuarterTank: 274,
      totalMilesDriven: 348,
      purpose: 'mixed',
      workMiles: 142,
      notes: 'Full tank run: Bucks Co. prep audits + highway test',
    },
    {
      id: 'fuel-nc-02',
      date: '2026-12-03',
      location: 'Sheetz · Roanoke, VA/NC Corridor',
      stateCode: 'NC',
      pricePerGal: 3.05,
      gallonsAdded: 10.8,
      tankBefore: '1/4',
      tankAfter: 'Full',
      milesAtHalfTank: 176,
      milesAtQuarterTank: 268,
      totalMilesDriven: 336,
      purpose: 'personal',
      workMiles: 0,
      notes: 'Pure southbound sightseeing transit (apps offline)',
    },
  ],
};

export interface CalculatorMetaInfo {
  id: CalculatorId;
  shortLabel: string;
  title: string;
  subtitle: string;
  icon: string;
}

export const CALCULATOR_META: Record<CalculatorId, CalculatorMetaInfo> = {
  survival: {
    id: 'survival',
    shortLabel: '1. Survival & Firewall',
    title: 'Core Survival & Pump Impulse Firewall',
    subtitle: 'Monthly floor, two-pup care, firewall savings & 12-week cash trajectory',
    icon: 'account_balance_wallet',
  },
  daily: {
    id: 'daily',
    shortLabel: '2. Daily Stack Builder',
    title: 'Daily Non-Courier Workday Stack',
    subtitle: 'Dawn, anchor, return inspection & zero-mile dusk blocks vs. survival floor',
    icon: 'view_module',
  },
  tax: {
    id: 'tax',
    shortLabel: '3. 2026 Tax & States',
    title: '2026 Split-Year Mileage, Tax & Nexus Checker',
    subtitle: '72.5¢ H1 / 76¢ H2 mileage, SE + QBI tax set-aside & multi-state triggers',
    icon: 'gavel',
  },
  lodging: {
    id: 'lodging',
    shortLabel: '4. Lodging & House-Sits',
    title: 'Lodging Arbitrage & TrustedHousesitters Math',
    subtitle: 'THS $12/sit fee breakeven & dynamic 90-day winter stay comparator',
    icon: 'home_work',
  },
  corridor: {
    id: 'corridor',
    shortLabel: '5. Route Fuel & Runway',
    title: 'Corridor Fuel, Backhaul & Cash Runway',
    subtitle: 'Stop-to-stop AAA gas math, backhaul offsets & multi-week savings trajectory',
    icon: 'route',
  },
  gigmix: {
    id: 'gigmix',
    shortLabel: '6. Platform Mix & Yield',
    title: 'Monthly Non-Courier Platform Mix & Yield',
    subtitle: 'Anchor + Remote AI/UX + Inspections + Skilled local true net $/hr',
    icon: 'tune',
  },
  mileage: {
    id: 'mileage',
    shortLabel: '7. Tank & Mileage Log',
    title: 'Fuel Purchase, Tank Range & Work/Personal Mileage',
    subtitle: 'Log gas stops, 1/2 & 1/4 tank to empty miles, real MPG & work vs. personal split',
    icon: 'local_gas_station',
  },
};

export const CALCULATOR_ORDER: CalculatorId[] = [
  'survival',
  'daily',
  'tax',
  'lodging',
  'corridor',
  'gigmix',
  'mileage',
];

export const ALL_STATE_OPTIONS = [
  'TX',
  'FL',
  'TN',
  'NV',
  'GA',
  'IL',
  'LA',
  'AZ',
  'NC',
  'SC',
  'VA',
  'PA',
  'NY',
  'OH',
  'MI',
  'CO',
  'NM',
  'CA',
];

export const STATE_TAX_RATES_EST: Record<string, number> = {
  TX: 0,
  FL: 0,
  TN: 0,
  NV: 0,
  GA: 0.0519,
  IL: 0.0495,
  LA: 0.03,
  AZ: 0.025,
  NC: 0.0425,
  SC: 0.062,
  VA: 0.0575,
  PA: 0.0307,
  NY: 0.055,
  OH: 0.035,
  MI: 0.0425,
  CO: 0.044,
  NM: 0.049,
  CA: 0.06,
};

export interface TrajectoryWeekPoint {
  week: number;
  label: string;
  cumulativeReserve: number;
  weeklyDelta: number;
}

export interface DerivedMetrics {
  fuelPerMile: number;
  totalMiles: number;
  monthlyFuel: number;
  soloCoreSurvival: number;
  pupMonthlyTotal: number;
  totalCoreSurvival: number;
  weeklyUnplannedSpend: number;
  weeklyFirewallSpend: number;
  weeklyImpulseLeak: number; // Weekly excess saved by enforcing firewall cap
  monthlyImpulseLeak: number; // Monthly actual budgeted pump spend under firewall cap
  monthlyAvoidedLeak: number; // Monthly savings from firewall cap
  twelveWkImpulseSaved: number;
  annualImpulseSaved: number;
  totalFunAndImpulse: number;
  freedomMargin: number;
  freedomRate: number;
  netAfterPersonal: number;
  legacyDrivingCost: number;
  savingsVsLegacy: number;
  monthlyIrsDeduction: number;
  dailyGross: number;
  dailyHours: number;
  dailyMiles: number;
  dailyDirectFuel: number;
  dailyBenchmarkCost: number;
  dailyNetDirect: number;
  dailyNetPostIns: number;
  dailyNetBenchmark: number;
  dailyHourlyNet: number;
  dailyHourlyBenchmark: number;
  canBreakEven: boolean;
  workdaysToBreakEven: number;
  freeDaysPerMonth: number;
  weeklyTrajectory: TrajectoryWeekPoint[];
}

/**
 * Computes core monthly survival, fixed pump impulse firewall savings vs. capped spend,
 * daily workday stack metrics, and a real 12-week cash trajectory.
 */
export function computeCoreMetrics(
  budget: BudgetState,
  includePupsInCore: boolean,
  dailyBlocks: DailyBlock[]
): DerivedMetrics {
  const safeMpg = Math.max(10, budget.mpg || 30);
  const fuelPerMile = Math.max(0, budget.gasPrice) / safeMpg;
  const totalMiles = Math.max(0, budget.transitMiles) + Math.max(0, budget.localMiles);
  const monthlyFuel = totalMiles * fuelPerMile;

  const soloCoreSurvival =
    Math.max(0, budget.lodging) +
    monthlyFuel +
    Math.max(0, budget.maintReserve) +
    Math.max(0, budget.insurance) +
    Math.max(0, budget.food) +
    Math.max(0, budget.phoneData) +
    Math.max(0, budget.laundry);

  const pupMonthlyTotal =
    Math.max(0, budget.pupFoodTreats) +
    Math.max(0, budget.pupVetReserve) +
    Math.max(0, budget.pupGearCare);

  const totalCoreSurvival =
    soloCoreSurvival + (includePupsInCore ? pupMonthlyTotal : 0);

  // Pump Impulse Firewall:
  // - unplannedSpendPerStop = what you'd spend per stop WITHOUT the firewall
  // - firewallCapPerStop = hard cap enforced by the firewall
  // - actual capped spend per stop = min(unplanned, cap)
  // - avoided leak (saved per stop) = max(0, unplanned - cap)
  const stops = Math.max(0, budget.fuelStopsPerWeek);
  const unplanned = Math.max(0, budget.unplannedSpendPerStop);
  const cap = Math.max(0, budget.firewallCapPerStop);

  const weeklyUnplannedSpend = stops * unplanned;
  const weeklyFirewallSpend = stops * Math.min(unplanned, cap);
  const weeklyImpulseLeak = stops * Math.max(0, unplanned - cap);

  const monthlyImpulseLeak = weeklyFirewallSpend * 4.33;
  const monthlyAvoidedLeak = weeklyImpulseLeak * 4.33;
  const twelveWkImpulseSaved = weeklyImpulseLeak * 12;
  const annualImpulseSaved = weeklyImpulseLeak * 52;

  const totalFunAndImpulse =
    monthlyImpulseLeak +
    Math.max(0, budget.sightseeingFun) +
    Math.max(0, budget.souvenirs);

  const freedomMargin = budget.income - totalCoreSurvival;
  const freedomRate = budget.income > 0 ? (freedomMargin / budget.income) * 100 : 0;
  const netAfterPersonal = freedomMargin - totalFunAndImpulse;

  const legacyDrivingCost = totalMiles * LEGACY_BENCHMARK_PER_MILE;
  const savingsVsLegacy = legacyDrivingCost - (monthlyFuel + Math.max(0, budget.maintReserve));
  const monthlyIrsDeduction = Math.max(0, budget.localMiles) * IRS_MILEAGE_RATE_2026_H2;

  const dailyGross = dailyBlocks.reduce((acc, b) => acc + Math.max(0, b.gross), 0);
  const dailyHours = dailyBlocks.reduce((acc, b) => acc + Math.max(0, b.hours), 0);
  const dailyMiles = dailyBlocks.reduce((acc, b) => acc + Math.max(0, b.miles), 0);
  const dailyDirectFuel = dailyMiles * fuelPerMile;
  const dailyBenchmarkCost = dailyMiles * LEGACY_BENCHMARK_PER_MILE;
  const dailyNetDirect = dailyGross - dailyDirectFuel;
  const dailyNetPostIns = dailyNetDirect - Math.max(0, budget.insurance) / 20;
  const dailyNetBenchmark = dailyGross - dailyBenchmarkCost;
  const dailyHourlyNet = dailyHours > 0 ? dailyNetDirect / dailyHours : 0;
  const dailyHourlyBenchmark = dailyHours > 0 ? dailyNetBenchmark / dailyHours : 0;

  const canBreakEven = dailyNetDirect > 0;
  const workdaysToBreakEven = canBreakEven
    ? totalCoreSurvival / dailyNetDirect
    : totalCoreSurvival === 0
    ? 0
    : 99;
  const freeDaysPerMonth = canBreakEven
    ? Math.max(0, Math.round(30 - workdaysToBreakEven))
    : 0;

  // Real 12-week cumulative trajectory (12 weeks = 12/4.33 months)
  const weeklyNet = netAfterPersonal / 4.33;
  const weeklyTrajectory: TrajectoryWeekPoint[] = Array.from({ length: 12 }, (_, idx) => {
    const wk = idx + 1;
    return {
      week: wk,
      label: `W${wk}`,
      cumulativeReserve: Math.round(weeklyNet * wk),
      weeklyDelta: Math.round(weeklyNet),
    };
  });

  return {
    fuelPerMile,
    totalMiles,
    monthlyFuel,
    soloCoreSurvival,
    pupMonthlyTotal,
    totalCoreSurvival,
    weeklyUnplannedSpend,
    weeklyFirewallSpend,
    weeklyImpulseLeak,
    monthlyImpulseLeak,
    monthlyAvoidedLeak,
    twelveWkImpulseSaved,
    annualImpulseSaved,
    totalFunAndImpulse,
    freedomMargin,
    freedomRate,
    netAfterPersonal,
    legacyDrivingCost,
    savingsVsLegacy,
    monthlyIrsDeduction,
    dailyGross,
    dailyHours,
    dailyMiles,
    dailyDirectFuel,
    dailyBenchmarkCost,
    dailyNetDirect,
    dailyNetPostIns,
    dailyNetBenchmark,
    dailyHourlyNet,
    dailyHourlyBenchmark,
    canBreakEven,
    workdaysToBreakEven,
    freeDaysPerMonth,
    weeklyTrajectory,
  };
}

export interface StateVerdictResult {
  tier: string;
  color: string;
  triggered: boolean;
  estimatedStateTax: number;
  verdict: string;
}

/**
 * Evaluates nonresident filing triggers accurately:
 * - GA compares against total annual income (max of gross1099Annual & state-stop sum)
 * - 1-day trigger states flag whenever days > 0 OR gross > 0
 * - IL & LA trigger > 30 workdays (and report zero-work transit cleanly)
 */
export function getStateVerdict(
  code: string,
  days: number,
  gross: number,
  totalAnnualGross: number
): StateVerdictResult {
  const rate = STATE_TAX_RATES_EST[code] ?? 0.04;
  if (['TX', 'FL', 'TN', 'NV'].includes(code)) {
    return {
      tier: '0% Wage Tax',
      color: 'bg-secondary-container text-on-secondary-container',
      triggered: false,
      estimatedStateTax: 0,
      verdict: 'Zero state individual wage income tax return required.',
    };
  }
  if (days <= 0 && gross <= 0) {
    return {
      tier: 'Pure Transit',
      color: 'bg-primary-fixed text-on-primary-fixed',
      triggered: false,
      estimatedStateTax: 0,
      verdict: `Zero work days or earnings logged in ${code} — pure transit (no return triggered).`,
    };
  }
  if (code === 'GA') {
    const base = Math.max(gross, totalAnnualGross);
    const pct = base > 0 ? (gross / base) * 100 : 0;
    const triggered = gross > 5000 || pct > 5;
    return {
      tier: 'Buffer State',
      color: triggered
        ? 'bg-tertiary-fixed text-on-tertiary-fixed'
        : 'bg-primary-fixed text-on-primary-fixed',
      triggered,
      estimatedStateTax: triggered ? Math.round(gross * rate) : 0,
      verdict: triggered
        ? `Exceeds GA buffer ($5,000 or 5% of $${Math.round(base).toLocaleString()} total — currently ${pct.toFixed(1)}%). Expect GA nonresident return.`
        : `Safe under GA buffer ($5,000 and 5% of $${Math.round(base).toLocaleString()} total — currently ${pct.toFixed(1)}%).`,
    };
  }
  if (code === 'IL' || code === 'LA') {
    const triggered = days > 30;
    return {
      tier: 'Buffer State',
      color: triggered
        ? 'bg-tertiary-fixed text-on-tertiary-fixed'
        : 'bg-primary-fixed text-on-primary-fixed',
      triggered,
      estimatedStateTax: triggered ? Math.round(gross * rate) : 0,
      verdict: triggered
        ? `Over 30-day ${code} statutory threshold (${days} days). Nonresident return applies.`
        : `Safe under ${code} 30-day statutory buffer (${days}/30 days).`,
    };
  }
  if (STATE_TAX_RULES.oneDayTrigger.includes(code)) {
    return {
      tier: '1-Day Trigger',
      color: 'bg-tertiary-fixed text-on-tertiary-fixed',
      triggered: true,
      estimatedStateTax: Math.round(gross * rate),
      verdict: `1-day filing trigger in ${code}! Batch into a multi-week hub or keep apps offline on transit hops.`,
    };
  }
  return {
    tier: 'Check State Rule',
    color: 'bg-topo-parchment text-on-surface',
    triggered: gross > 0,
    estimatedStateTax: Math.round(gross * rate),
    verdict: 'Verify nonresident threshold for this state before working.',
  };
}

export interface TaxDerivedMetrics {
  h1Deduction: number;
  h2Deduction: number;
  totalMileageDeduction: number;
  actualPumpForBizMiles: number;
  taxShieldBonus: number;
  netScheduleC: number;
  seTaxableBase: number;
  estimatedSeTax: number;
  halfSeDeduction: number;
  qbiDeduction: number;
  federalTaxableIncome: number;
  estimatedFederalIncomeTax: number;
  totalFederalTax: number;
  quarterly1040Es: number;
  effectiveTaxSetAsidePct: number;
  totalStateGross: number;
  stateCheckTotalGross: number;
  triggeredStateCount: number;
  estimatedTotalStateTax: number;
}

function computeSingleFederalTax2026(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;
  // 2026 single-filer progressive brackets estimate (10% / 12% / 22%)
  const b1 = 12400;
  const b2 = 50400;
  if (taxableIncome <= b1) return taxableIncome * 0.1;
  if (taxableIncome <= b2) return b1 * 0.1 + (taxableIncome - b1) * 0.12;
  return b1 * 0.1 + (b2 - b1) * 0.12 + (taxableIncome - b2) * 0.22;
}

export function computeTaxMetrics(
  taxCalc: TaxCalcState,
  fuelPerMile: number
): TaxDerivedMetrics {
  const h1Miles = Math.max(0, taxCalc.h1Miles);
  const h2Miles = Math.max(0, taxCalc.h2Miles);
  const otherScheduleC = Math.max(0, taxCalc.otherScheduleC);
  const gross1099Annual = Math.max(0, taxCalc.gross1099Annual);

  const h1Deduction = h1Miles * IRS_MILEAGE_RATE_2026_H1;
  const h2Deduction = h2Miles * IRS_MILEAGE_RATE_2026_H2;
  const totalMileageDeduction = h1Deduction + h2Deduction;
  const actualPumpForBizMiles = (h1Miles + h2Miles) * fuelPerMile;
  const taxShieldBonus = totalMileageDeduction - actualPumpForBizMiles;

  const netScheduleC = Math.max(0, gross1099Annual - totalMileageDeduction - otherScheduleC);
  const seTaxableBase = netScheduleC * 0.9235;
  // IRS Schedule SE triggers when net earnings from self-employment (92.35% of net profit) >= $400
  const estimatedSeTax = seTaxableBase >= 400 ? seTaxableBase * 0.153 : 0;
  const halfSeDeduction = estimatedSeTax * 0.5;
  const qbiDeduction = Math.max(0, (netScheduleC - halfSeDeduction) * 0.2);
  const federalTaxableIncome = Math.max(
    0,
    netScheduleC - halfSeDeduction - qbiDeduction - STANDARD_DEDUCTION_SINGLE_2026
  );
  const estimatedFederalIncomeTax = computeSingleFederalTax2026(federalTaxableIncome);
  const totalFederalTax = estimatedSeTax + estimatedFederalIncomeTax;
  const quarterly1040Es = totalFederalTax / 4;
  const effectiveTaxSetAsidePct =
    netScheduleC > 0 ? (totalFederalTax / netScheduleC) * 100 : 0;

  const totalStateGross = taxCalc.stateStops.reduce(
    (acc, s) => acc + Math.max(0, s.grossEarned),
    0
  );
  const stateCheckTotalGross = Math.max(gross1099Annual, totalStateGross);

  let triggeredStateCount = 0;
  let estimatedTotalStateTax = 0;
  for (const s of taxCalc.stateStops) {
    const verdict = getStateVerdict(
      s.stateCode,
      s.daysWorked,
      s.grossEarned,
      stateCheckTotalGross
    );
    if (verdict.triggered) {
      triggeredStateCount += 1;
      estimatedTotalStateTax += verdict.estimatedStateTax;
    }
  }

  return {
    h1Deduction,
    h2Deduction,
    totalMileageDeduction,
    actualPumpForBizMiles,
    taxShieldBonus,
    netScheduleC,
    seTaxableBase,
    estimatedSeTax,
    halfSeDeduction,
    qbiDeduction,
    federalTaxableIncome,
    estimatedFederalIncomeTax,
    totalFederalTax,
    quarterly1040Es,
    effectiveTaxSetAsidePct,
    totalStateGross,
    stateCheckTotalGross,
    triggeredStateCount,
    estimatedTotalStateTax,
  };
}

export interface LodgingModeComparison {
  id: LodgingModeId;
  mode: string;
  costForStay: number;
  monthlyEquivalent: number;
  pupBadge: string;
  detail: string;
}

export interface LodgingDerivedMetrics {
  thBasic: number;
  thStandard: number;
  thPremium: number;
  bestTier: string;
  breakevenVsStandard: number;
  breakevenVsBasic: number;
  modes: LodgingModeComparison[];
  selectedModeRow: LodgingModeComparison;
}

export function computeLodgingMetrics(lodgingCalc: LodgingCalcState): LodgingDerivedMetrics {
  const sits = Math.max(1, lodgingCalc.expectedSits);
  const mult = lodgingCalc.use30Discount ? 0.7 : 1.0;

  const thBasicBase = 129 * mult;
  const thStandardBase = 169 * mult;
  const thPremium = Math.round(259 * mult);

  const thBasic = Math.round(thBasicBase + sits * 12);
  const thStandard = Math.round(thStandardBase + sits * 12);

  const breakevenVsStandard = Math.ceil((259 * mult - thStandardBase) / 12); // 8 full, 6 w/ 30% off
  const breakevenVsBasic = Math.ceil((259 * mult - thBasicBase) / 12); // 11 full, 8 w/ 30% off

  const bestTier =
    thPremium <= thBasic && thPremium <= thStandard
      ? 'Premium ($0 sit fees)'
      : thBasic <= thStandard
      ? 'Basic + $12/sit'
      : 'Standard + $12/sit';

  const days = Math.max(14, lodgingCalc.stayDays);
  const months = days / 30;
  const blmPassesNeeded = Math.max(1, Math.ceil(days / 210)); // LTVA covers Sept 15 - Apr 15 (~7 mo)
  const blmCost = days <= 14 ? 40 : 180 * blmPassesNeeded;

  const bestThsCost = Math.min(thBasic, thStandard, thPremium);
  const thsPlusHsaCost = bestThsCost + 49; // + House Sitters America $49/yr

  const rvCost = Math.round(Math.max(0, lodgingCalc.rvMonthlyRate) * months);
  const effectiveMotelNightly =
    Math.max(0, lodgingCalc.motelNightlyRate) *
    (1 - Math.min(75, Math.max(0, lodgingCalc.motelDiscountPct)) / 100);
  const motelStays = Math.max(1, Math.ceil(days / 28));
  const motelCost = Math.round(
    effectiveMotelNightly * days + Math.max(0, lodgingCalc.motelPetFee) * motelStays
  );
  const coolworksCost = Math.round(250 * months);

  const modes: LodgingModeComparison[] = [
    {
      id: 'car-camp',
      mode: 'Equipped Car / Public-Land Camping',
      costForStay: 0,
      monthlyEquivalent: 0,
      pupBadge: '10/10 Pup Freedom',
      detail:
        'Zero rent baseline. Pair with 12V heated blanket (cold nights), window mesh screens, and mild 64–72°F southern winter climates.',
    },
    {
      id: 'blm-ltva',
      mode: 'BLM LTVA Pass (Quartzsite / Yuma, AZ)',
      costForStay: blmCost,
      monthlyEquivalent: Math.round(blmCost / months),
      pupBadge: '10/10 Desert Paradise',
      detail:
        days <= 14
          ? '$40 short-term 14-day BLM pass incl. water, trash & dump access.'
          : '$180 full Sept 15–Apr 15 season incl. water, trash & dump access. Unbeatable value & space for two pups.',
    },
    {
      id: 'house-sit',
      mode: 'House & Pet Sitting (THS + House Sitters America)',
      costForStay: thsPlusHsaCost,
      monthlyEquivalent: Math.round(thsPlusHsaCost / months),
      pupBadge: 'Filter "Bring Own Dogs"',
      detail: `Best THS tier ($${bestThsCost}/yr) + House Sitters America ($49/yr, $0/sit). Full kitchen & private residential Wi-Fi (gold for Prolific/AI).`,
    },
    {
      id: 'rv-park',
      mode: `RV Park Full Hookups ($${lodgingCalc.rvMonthlyRate}/mo)`,
      costForStay: rvCost,
      monthlyEquivalent: Math.round(lodgingCalc.rvMonthlyRate),
      pupBadge: '9/10 Easy & Hookups',
      detail:
        'Winter 2026–2027 medians: Quartzsite $400/mo, TX central/coastal $500–$650/mo, Yuma $713/mo, Tucson $825/mo (vs. Phoenix peak $1,180–$1,450).',
    },
    {
      id: 'motel-28',
      mode: `Extended-Stay Motels (${lodgingCalc.motelDiscountPct}% Off + Pet Fee)`,
      costForStay: motelCost,
      monthlyEquivalent: Math.round(motelCost / months),
      pupBadge: `+$${lodgingCalc.motelPetFee}/stay Pet Fee`,
      detail: `$${lodgingCalc.motelNightlyRate}/nt base × ${lodgingCalc.motelDiscountPct}% long-stay discount = $${effectiveMotelNightly.toFixed(2)}/nt (${motelStays} stay cycle${motelStays === 1 ? '' : 's'}). Call front desk directly.`,
    },
    {
      id: 'coolworks',
      mode: 'CoolWorks Winter Housing / Workaway',
      costForStay: coolworksCost,
      monthlyEquivalent: 250,
      pupBadge: 'Verify Pet Policy',
      detail:
        'CoolWorks resorts (~$125/pay period room+utils); Workaway ($69/yr, 25 hr/wk trade — save for slow sightseeing weeks, not peak earning hubs).',
    },
  ];

  const selectedModeRow =
    modes.find((m) => m.id === lodgingCalc.selectedMode) ?? modes[0];

  return {
    thBasic,
    thStandard,
    thPremium,
    bestTier,
    breakevenVsStandard,
    breakevenVsBasic,
    modes,
    selectedModeRow,
  };
}

export interface CorridorHubAdvantage {
  stop: CorridorStop;
  monthlyGasSavingsVsHome: number;
  estimatedTaxSavingsNote: string;
  compositeScore: string;
}

export interface CorridorDerivedMetrics {
  originStop: CorridorStop;
  destStop: CorridorStop;
  oneWayMiles: number;
  totalRouteMiles: number;
  avgCorridorGasPrice: number;
  gallonsRequired: number;
  transitFuelCost: number;
  homeGasFuelCost: number;
  fuelSpreadSavings: number;
  backhaulOffset: number;
  netTransitFuelCost: number;
  weeklyLivingCost: number;
  weeklyWorkIncome: number;
  weeklyNetCashflow: number;
  endingCashReserve: number;
  zeroIncomeRunwayWeeks: number;
  hubComparisons: CorridorHubAdvantage[];
}

function computeStopDistance(a: CorridorStop, b: CorridorStop): number {
  if (a.id === b.id) return 0;
  // Florida branches off Atlanta (750 mi from PA; FL is 1,210 mi from PA -> 460 mi past Atlanta)
  const aIsFl = a.id === 'florida-warm-belt';
  const bIsFl = b.id === 'florida-warm-belt';
  if (aIsFl !== bIsFl) {
    const other = aIsFl ? b : a;
    if (other.order <= 2) {
      // PA, NC, or ATL to/from FL directly along East Coast spine
      return Math.abs(1210 - other.milesFromStart);
    }
    // Via Atlanta junction (750 mi)
    return 460 + Math.abs(other.milesFromStart - 750);
  }
  return Math.abs(b.milesFromStart - a.milesFromStart);
}

export function computeCorridorMetrics(
  corridorCalc: CorridorCalcState,
  budget: BudgetState,
  metrics: DerivedMetrics
): CorridorDerivedMetrics {
  const originStop =
    CORRIDOR_STOPS.find((s) => s.id === corridorCalc.originStopId) ?? CORRIDOR_STOPS[0];
  const destStop =
    CORRIDOR_STOPS.find((s) => s.id === corridorCalc.destStopId) ?? CORRIDOR_STOPS[6];

  const baseOneWay = computeStopDistance(originStop, destStop);
  const detourMult = 1 + Math.max(0, corridorCalc.detourPct) / 100;
  const oneWayMiles = Math.round(baseOneWay * detourMult);
  const legMult = corridorCalc.roundTrip ? 2 : 1;
  const totalRouteMiles = oneWayMiles * legMult;

  // Segment-weighted average AAA gas price across stops traversed
  const minOrder = Math.min(originStop.order, destStop.order);
  const maxOrder = Math.max(originStop.order, destStop.order);
  const traversed = CORRIDOR_STOPS.filter(
    (s) => s.order >= minOrder && s.order <= maxOrder && (s.id !== 'florida-warm-belt' || originStop.id === 'florida-warm-belt' || destStop.id === 'florida-warm-belt')
  );
  const avgCorridorGasPrice =
    traversed.length > 0
      ? traversed.reduce((sum, s) => sum + s.gasPriceNov2026, 0) / traversed.length
      : originStop.gasPriceNov2026;

  const safeMpg = Math.max(10, budget.mpg || 30);
  const gallonsRequired = totalRouteMiles / safeMpg;
  const transitFuelCost = gallonsRequired * avgCorridorGasPrice;
  const homeGasFuelCost = gallonsRequired * Math.max(0, budget.gasPrice);
  const fuelSpreadSavings = homeGasFuelCost - transitFuelCost;

  const backhaulOffset = Math.max(0, corridorCalc.backhaulPerLeg) * legMult;
  const netTransitFuelCost = transitFuelCost - backhaulOffset;

  const weeklyLivingCost = (metrics.totalCoreSurvival + metrics.totalFunAndImpulse) / 4.33;
  const weeklyWorkIncome =
    Math.max(0, corridorCalc.workdaysPerWeek) * metrics.dailyNetDirect;
  const weeklyNetCashflow = weeklyWorkIncome - weeklyLivingCost;

  const weeks = Math.max(1, corridorCalc.tripWeeks);
  const endingCashReserve =
    corridorCalc.startingSavings + weeklyNetCashflow * weeks - netTransitFuelCost;

  const zeroIncomeRunwayWeeks =
    weeklyLivingCost > 0
      ? Math.max(0, (corridorCalc.startingSavings - Math.max(0, netTransitFuelCost)) / weeklyLivingCost)
      : 52;

  const compareIds = [
    'houston-tx',
    'tucson-az',
    'phoenix-scottsdale-az',
    'quartzsite-yuma-az',
    'florida-warm-belt',
    'nevada-california',
  ];
  const hubComparisons: CorridorHubAdvantage[] = compareIds
    .map((id) => CORRIDOR_STOPS.find((s) => s.id === id))
    .filter((s): s is CorridorStop => Boolean(s))
    .map((stop) => {
      const monthlyGal = metrics.totalMiles / safeMpg;
      const monthlyGasSavingsVsHome = Math.round(
        monthlyGal * (budget.gasPrice - stop.gasPriceNov2026)
      );
      const estimatedTaxSavingsNote =
        stop.taxTier === '0% Wage Tax'
          ? '0% state tax ($0 filing)'
          : stop.taxTier === 'Buffer State'
          ? 'Buffer protected'
          : 'Batch 4+ wks / 1 return';
      return {
        stop,
        monthlyGasSavingsVsHome,
        estimatedTaxSavingsNote,
        compositeScore: `${stop.winterTempF}°F · Work ${stop.shiftDemandScore}/10 · Pup ${stop.pupRating}/10`,
      };
    });

  return {
    originStop,
    destStop,
    oneWayMiles,
    totalRouteMiles,
    avgCorridorGasPrice,
    gallonsRequired,
    transitFuelCost,
    homeGasFuelCost,
    fuelSpreadSavings,
    backhaulOffset,
    netTransitFuelCost,
    weeklyLivingCost,
    weeklyWorkIncome,
    weeklyNetCashflow,
    endingCashReserve,
    zeroIncomeRunwayWeeks,
    hubComparisons,
  };
}

export interface GigMixTierBreakdown {
  id: string;
  label: string;
  gross: number;
  hours: number;
  miles: number;
  fuelCost: number;
  netDirect: number;
  netHourly: number;
}

export interface GigMixDerivedMetrics {
  tiers: GigMixTierBreakdown[];
  grossMonthly: number;
  payoutFees: number;
  grossAfterFees: number;
  totalHours: number;
  totalMiles: number;
  directFuelCost: number;
  benchmarkWearCost: number;
  irsWriteOff: number;
  monthlyNetDirect: number;
  monthlyNetBenchmark: number;
  trueNetHourly: number;
  coveragePct: number;
  monthlySurplusAfterCore: number;
}

export function computeGigMixMetrics(
  mix: GigMixCalcState,
  metrics: DerivedMetrics
): GigMixDerivedMetrics {
  const feeRate = Math.min(20, Math.max(0, mix.payoutFeePct)) / 100;

  const anchorGross =
    Math.max(0, mix.anchorShiftsPerMo) *
    Math.max(0, mix.anchorHoursPerShift) *
    Math.max(0, mix.anchorHourlyRate);
  const anchorHours = Math.max(0, mix.anchorShiftsPerMo) * Math.max(0, mix.anchorHoursPerShift);
  const anchorMiles = Math.max(0, mix.anchorShiftsPerMo) * Math.max(0, mix.anchorMilesPerShift);

  const remoteGross = Math.max(0, mix.remoteHoursPerMo) * Math.max(0, mix.remoteHourlyRate);
  const remoteHours = Math.max(0, mix.remoteHoursPerMo);
  const remoteMiles = 0;

  const inspGross =
    Math.max(0, mix.inspectionJobsPerMo) * Math.max(0, mix.inspectionPayPerJob);
  const inspHours =
    Math.max(0, mix.inspectionJobsPerMo) * Math.max(0, mix.inspectionHoursPerJob);
  const inspMiles =
    Math.max(0, mix.inspectionJobsPerMo) * Math.max(0, mix.inspectionMilesPerJob);

  const skilledGross =
    Math.max(0, mix.skilledJobsPerMo) *
    Math.max(0, mix.skilledHoursPerJob) *
    Math.max(0, mix.skilledHourlyRate);
  const skilledHours =
    Math.max(0, mix.skilledJobsPerMo) * Math.max(0, mix.skilledHoursPerJob);
  const skilledMiles =
    Math.max(0, mix.skilledJobsPerMo) * Math.max(0, mix.skilledMilesPerJob);

  const rawTiers = [
    { id: 'anchor', label: 'Anchor Day Shifts', gross: anchorGross, hours: anchorHours, miles: anchorMiles },
    { id: 'remote', label: 'Zero-Mile Remote AI/UX', gross: remoteGross, hours: remoteHours, miles: remoteMiles },
    { id: 'insp', label: 'Field Inspections & Audits', gross: inspGross, hours: inspHours, miles: inspMiles },
    { id: 'skilled', label: 'Skilled Local / Direct', gross: skilledGross, hours: skilledHours, miles: skilledMiles },
  ];

  const tiers: GigMixTierBreakdown[] = rawTiers.map((t) => {
    const afterFee = t.gross * (1 - feeRate);
    const fuelCost = t.miles * metrics.fuelPerMile;
    const netDirect = afterFee - fuelCost;
    const netHourly = t.hours > 0 ? netDirect / t.hours : 0;
    return {
      id: t.id,
      label: t.label,
      gross: t.gross,
      hours: t.hours,
      miles: t.miles,
      fuelCost,
      netDirect,
      netHourly,
    };
  });

  const grossMonthly = tiers.reduce((s, t) => s + t.gross, 0);
  const payoutFees = grossMonthly * feeRate;
  const grossAfterFees = grossMonthly - payoutFees;
  const totalHours = tiers.reduce((s, t) => s + t.hours, 0);
  const totalMiles = tiers.reduce((s, t) => s + t.miles, 0);
  const directFuelCost = totalMiles * metrics.fuelPerMile;
  const benchmarkWearCost = totalMiles * LEGACY_BENCHMARK_PER_MILE;
  const irsWriteOff = totalMiles * IRS_MILEAGE_RATE_2026_H2;
  const monthlyNetDirect = grossAfterFees - directFuelCost;
  const monthlyNetBenchmark = grossAfterFees - benchmarkWearCost;
  const trueNetHourly = totalHours > 0 ? monthlyNetDirect / totalHours : 0;
  const coveragePct =
    metrics.totalCoreSurvival > 0
      ? (monthlyNetDirect / metrics.totalCoreSurvival) * 100
      : 0;
  const monthlySurplusAfterCore = monthlyNetDirect - metrics.totalCoreSurvival;

  return {
    tiers,
    grossMonthly,
    payoutFees,
    grossAfterFees,
    totalHours,
    totalMiles,
    directFuelCost,
    benchmarkWearCost,
    irsWriteOff,
    monthlyNetDirect,
    monthlyNetBenchmark,
    trueNetHourly,
    coveragePct,
    monthlySurplusAfterCore,
  };
}

export interface MileageEntryMetrics {
  entry: FuelPurchaseEntry;
  purchaseCost: number;
  workMiles: number;
  personalMiles: number;
  measuredMpg: number;
  costPerMile: number;
  irsWriteOff: number;
  firstHalfMiles: number | null;
  secondHalfMiles: number | null;
  finalQuarterMiles: number | null;
}

export interface MileageDerivedMetrics {
  entries: MileageEntryMetrics[];
  totalMilesDriven: number;
  totalWorkMiles: number;
  totalPersonalMiles: number;
  workSharePct: number;
  totalGallons: number;
  totalFuelSpent: number;
  weightedAvgPricePerGal: number;
  measuredMpg: number;
  avgCostPerMile: number;
  totalIrsWriteOff: number;
  effectiveMpgForRange: number;
  fullTankEstMiles: number;
  halfTankEstMiles: number;
  quarterTankEstMiles: number;
  estimatedMilesRemaining: number;
  avgHalfTankMiles: number | null;
  avgQuarterTankMiles: number | null;
}

const TANK_LEVEL_FRACTION: Record<TankLevel, number> = {
  Full: 1.0,
  '3/4': 0.75,
  '1/2': 0.5,
  '1/4': 0.25,
  Empty: 0.05,
};

export function computeMileageMetrics(
  mileageCalc: MileageCalcState,
  fallbackMpg: number
): MileageDerivedMetrics {
  const entries: MileageEntryMetrics[] = mileageCalc.entries.map((entry) => {
    const price = Math.max(0, entry.pricePerGal);
    const gal = Math.max(0, entry.gallonsAdded);
    const total = Math.max(0, entry.totalMilesDriven);
    const purchaseCost = price * gal;

    const workMiles =
      entry.purpose === 'work'
        ? total
        : entry.purpose === 'personal'
        ? 0
        : Math.min(total, Math.max(0, entry.workMiles));
    const personalMiles = Math.max(0, total - workMiles);
    const measuredMpg = gal > 0 && total > 0 ? total / gal : 0;
    const costPerMile = total > 0 ? purchaseCost / total : 0;
    const irsWriteOff = workMiles * IRS_MILEAGE_RATE_2026_H2;

    const half =
      typeof entry.milesAtHalfTank === 'number' && entry.milesAtHalfTank > 0
        ? Math.min(total, entry.milesAtHalfTank)
        : null;
    const quarter =
      typeof entry.milesAtQuarterTank === 'number' && entry.milesAtQuarterTank > 0
        ? Math.min(total, entry.milesAtQuarterTank)
        : null;

    return {
      entry,
      purchaseCost,
      workMiles,
      personalMiles,
      measuredMpg,
      costPerMile,
      irsWriteOff,
      firstHalfMiles: half,
      secondHalfMiles: half !== null && total > 0 ? Math.max(0, total - half) : null,
      finalQuarterMiles:
        quarter !== null && total > 0 ? Math.max(0, total - quarter) : null,
    };
  });

  const totalMilesDriven = entries.reduce((s, e) => s + e.entry.totalMilesDriven, 0);
  const totalWorkMiles = entries.reduce((s, e) => s + e.workMiles, 0);
  const totalPersonalMiles = entries.reduce((s, e) => s + e.personalMiles, 0);
  const workSharePct =
    totalMilesDriven > 0 ? (totalWorkMiles / totalMilesDriven) * 100 : 0;

  const totalGallons = entries.reduce((s, e) => s + Math.max(0, e.entry.gallonsAdded), 0);
  const totalFuelSpent = entries.reduce((s, e) => s + e.purchaseCost, 0);
  const weightedAvgPricePerGal = totalGallons > 0 ? totalFuelSpent / totalGallons : 0;
  const measuredMpg = totalGallons > 0 ? totalMilesDriven / totalGallons : 0;
  const avgCostPerMile = totalMilesDriven > 0 ? totalFuelSpent / totalMilesDriven : 0;
  const totalIrsWriteOff = totalWorkMiles * IRS_MILEAGE_RATE_2026_H2;

  const effectiveMpgForRange = measuredMpg > 0 ? measuredMpg : Math.max(10, fallbackMpg);
  const cap = Math.max(5, mileageCalc.tankCapacityGal || 13.5);
  const fullTankEstMiles = cap * effectiveMpgForRange;
  const halfTankEstMiles = fullTankEstMiles * 0.5;
  const quarterTankEstMiles = fullTankEstMiles * 0.25;
  const estimatedMilesRemaining =
    fullTankEstMiles * (TANK_LEVEL_FRACTION[mileageCalc.currentTankLevel] ?? 0.5);

  const halfReadings = entries
    .map((e) => e.firstHalfMiles)
    .filter((v): v is number => v !== null);
  const quarterReadings = entries
    .map((e) => e.entry.milesAtQuarterTank)
    .filter((v): v is number => typeof v === 'number' && v > 0);

  const avgHalfTankMiles =
    halfReadings.length > 0
      ? halfReadings.reduce((a, b) => a + b, 0) / halfReadings.length
      : null;
  const avgQuarterTankMiles =
    quarterReadings.length > 0
      ? quarterReadings.reduce((a, b) => a + b, 0) / quarterReadings.length
      : null;

  return {
    entries,
    totalMilesDriven,
    totalWorkMiles,
    totalPersonalMiles,
    workSharePct,
    totalGallons,
    totalFuelSpent,
    weightedAvgPricePerGal,
    measuredMpg,
    avgCostPerMile,
    totalIrsWriteOff,
    effectiveMpgForRange,
    fullTankEstMiles,
    halfTankEstMiles,
    quarterTankEstMiles,
    estimatedMilesRemaining,
    avgHalfTankMiles,
    avgQuarterTankMiles,
  };
}

export interface BridgeBuildParams {
  activeCalculator: CalculatorId;
  savedAt?: string;
  label?: string;
  stopName: string;
  budget: BudgetState;
  includePupsInCore: boolean;
  dailyBlocks: DailyBlock[];
  taxCalc: TaxCalcState;
  lodgingCalc: LodgingCalcState;
  corridorCalc: CorridorCalcState;
  gigMixCalc: GigMixCalcState;
  mileageCalc: MileageCalcState;
}

export function buildPublishedCalculatorSummary(
  params: BridgeBuildParams
): PublishedCalculatorSummary {
  const {
    activeCalculator,
    stopName,
    budget,
    includePupsInCore,
    dailyBlocks,
    taxCalc,
    lodgingCalc,
    corridorCalc,
    gigMixCalc,
    mileageCalc,
  } = params;
  const meta = CALCULATOR_META[activeCalculator];
  const metrics = computeCoreMetrics(budget, includePupsInCore, dailyBlocks);
  const taxMetrics = computeTaxMetrics(taxCalc, metrics.fuelPerMile);
  const lodgingMetrics = computeLodgingMetrics(lodgingCalc);
  const corridorMetrics = computeCorridorMetrics(corridorCalc, budget, metrics);
  const gigMixMetrics = computeGigMixMetrics(gigMixCalc, metrics);
  const mileageMetrics = computeMileageMetrics(mileageCalc, budget.mpg);

  if (activeCalculator === 'survival') {
    return {
      calculatorId: 'survival',
      calculatorTitle: meta.title,
      shortLabel: meta.shortLabel,
      headlineLabel: 'Monthly Core Floor + Pups',
      headlineValue: `$${Math.round(metrics.totalCoreSurvival).toLocaleString()}/mo`,
      subline: `${stopName} · ${budget.mpg} MPG @ $${budget.gasPrice.toFixed(2)}/gal · $${Math.round(budget.income).toLocaleString()}/mo income`,
      kpis: [
        { label: 'Core Survival', value: `$${Math.round(metrics.totalCoreSurvival).toLocaleString()}/mo`, tone: 'secondary' },
        { label: 'Freedom Margin', value: `${metrics.freedomMargin >= 0 ? '+' : '-'}$${Math.abs(Math.round(metrics.freedomMargin)).toLocaleString()}/mo`, tone: 'primary' },
        { label: 'Net Cushion', value: `${metrics.netAfterPersonal >= 0 ? '+' : '-'}$${Math.abs(Math.round(metrics.netAfterPersonal)).toLocaleString()}/mo`, tone: 'ink' },
        { label: '12-Wk Firewall Saved', value: `$${Math.round(metrics.twelveWkImpulseSaved).toLocaleString()}`, tone: 'neutral' },
      ],
      inputsSnapshot: {
        income: budget.income,
        mpg: budget.mpg,
        gasPrice: budget.gasPrice,
        transitMiles: budget.transitMiles,
        localMiles: budget.localMiles,
        lodging: budget.lodging,
        insurance: budget.insurance,
        food: budget.food,
        includePupsInCore,
        pupMonthlyTotal: metrics.pupMonthlyTotal,
        firewallCapPerStop: budget.firewallCapPerStop,
      },
      outputsSnapshot: {
        totalCoreSurvival: Math.round(metrics.totalCoreSurvival),
        freedomMargin: Math.round(metrics.freedomMargin),
        netAfterPersonal: Math.round(metrics.netAfterPersonal),
        twelveWkImpulseSaved: Math.round(metrics.twelveWkImpulseSaved),
        fuelPerMile: Number(metrics.fuelPerMile.toFixed(3)),
      },
    };
  }

  if (activeCalculator === 'daily') {
    const beText = metrics.canBreakEven
      ? `${metrics.workdaysToBreakEven.toFixed(1)} d/mo`
      : 'Unreachable';
    return {
      calculatorId: 'daily',
      calculatorTitle: meta.title,
      shortLabel: meta.shortLabel,
      headlineLabel: 'Stacked Day Net Cash',
      headlineValue: `$${Math.round(metrics.dailyNetDirect).toLocaleString()}/day`,
      subline: `${dailyBlocks.length} work blocks · ${metrics.dailyHours.toFixed(1)} hrs · ${metrics.dailyMiles} work mi · ${beText} to break even`,
      kpis: [
        { label: 'Daily Gross', value: `$${Math.round(metrics.dailyGross).toLocaleString()}`, tone: 'neutral' },
        { label: 'Net Direct Keep', value: `$${Math.round(metrics.dailyNetDirect).toLocaleString()}/day`, tone: 'secondary' },
        { label: 'Effective Hourly', value: `$${metrics.dailyHourlyNet.toFixed(2)}/hr`, tone: 'primary' },
        { label: 'Break-Even Pace', value: beText, tone: 'ink' },
      ],
      inputsSnapshot: {
        blockCount: dailyBlocks.length,
        totalHours: Number(metrics.dailyHours.toFixed(2)),
        totalMiles: metrics.dailyMiles,
        mpg: budget.mpg,
        gasPrice: budget.gasPrice,
      },
      outputsSnapshot: {
        dailyGross: Math.round(metrics.dailyGross),
        dailyDirectFuel: Number(metrics.dailyDirectFuel.toFixed(2)),
        dailyNetDirect: Math.round(metrics.dailyNetDirect),
        dailyHourlyNet: Number(metrics.dailyHourlyNet.toFixed(2)),
        workdaysToBreakEven: metrics.canBreakEven ? Number(metrics.workdaysToBreakEven.toFixed(1)) : 99,
      },
    };
  }

  if (activeCalculator === 'tax') {
    return {
      calculatorId: 'tax',
      calculatorTitle: meta.title,
      shortLabel: meta.shortLabel,
      headlineLabel: 'IRS Mileage Deduction (2026)',
      headlineValue: `$${Math.round(taxMetrics.totalMileageDeduction).toLocaleString()}`,
      subline: `${(taxCalc.h1Miles + taxCalc.h2Miles).toLocaleString()} biz mi · $${taxCalc.gross1099Annual.toLocaleString()} 1099 gross · ${taxMetrics.triggeredStateCount} state return(s)`,
      kpis: [
        { label: 'Mileage Deduction', value: `$${Math.round(taxMetrics.totalMileageDeduction).toLocaleString()}`, tone: 'secondary' },
        { label: 'Net Schedule C', value: `$${Math.round(taxMetrics.netScheduleC).toLocaleString()}`, tone: 'neutral' },
        { label: 'Est. Total Fed Tax', value: `$${Math.round(taxMetrics.totalFederalTax).toLocaleString()}`, tone: 'primary' },
        { label: 'Quarterly 1040-ES', value: `$${Math.round(taxMetrics.quarterly1040Es).toLocaleString()}`, tone: 'ink' },
      ],
      inputsSnapshot: {
        h1Miles: taxCalc.h1Miles,
        h2Miles: taxCalc.h2Miles,
        gross1099Annual: taxCalc.gross1099Annual,
        otherScheduleC: taxCalc.otherScheduleC,
        stateCount: taxCalc.stateStops.length,
      },
      outputsSnapshot: {
        totalMileageDeduction: Number(taxMetrics.totalMileageDeduction.toFixed(2)),
        netScheduleC: Math.round(taxMetrics.netScheduleC),
        estimatedSeTax: Math.round(taxMetrics.estimatedSeTax),
        totalFederalTax: Math.round(taxMetrics.totalFederalTax),
        triggeredStateCount: taxMetrics.triggeredStateCount,
      },
    };
  }

  if (activeCalculator === 'lodging') {
    const sel = lodgingMetrics.selectedModeRow;
    return {
      calculatorId: 'lodging',
      calculatorTitle: meta.title,
      shortLabel: meta.shortLabel,
      headlineLabel: `${lodgingCalc.stayDays}-Day Best Stay (${sel.mode.split(' ')[0]})`,
      headlineValue: `$${sel.costForStay.toLocaleString()}`,
      subline: `THS Best at ${lodgingCalc.expectedSits} sits: ${lodgingMetrics.bestTier} · ~$${sel.monthlyEquivalent.toLocaleString()}/mo avg`,
      kpis: [
        { label: `${lodgingCalc.stayDays}-Day Cost`, value: `$${sel.costForStay.toLocaleString()}`, tone: 'secondary' },
        { label: 'Monthly Avg', value: `$${sel.monthlyEquivalent.toLocaleString()}/mo`, tone: 'primary' },
        { label: 'THS Best Tier', value: lodgingMetrics.bestTier.split(' ')[0], tone: 'neutral' },
        { label: 'THS Premium', value: `$${lodgingMetrics.thPremium}/yr`, tone: 'ink' },
      ],
      inputsSnapshot: {
        selectedMode: lodgingCalc.selectedMode,
        stayDays: lodgingCalc.stayDays,
        expectedSits: lodgingCalc.expectedSits,
        use30Discount: lodgingCalc.use30Discount,
        motelNightlyRate: lodgingCalc.motelNightlyRate,
        rvMonthlyRate: lodgingCalc.rvMonthlyRate,
      },
      outputsSnapshot: {
        selectedStayCost: sel.costForStay,
        selectedMonthlyAvg: sel.monthlyEquivalent,
        thBasic: lodgingMetrics.thBasic,
        thStandard: lodgingMetrics.thStandard,
        thPremium: lodgingMetrics.thPremium,
      },
    };
  }

  if (activeCalculator === 'corridor') {
    return {
      calculatorId: 'corridor',
      calculatorTitle: meta.title,
      shortLabel: meta.shortLabel,
      headlineLabel: `${corridorCalc.tripWeeks}-Wk Ending Cash Reserve`,
      headlineValue: `$${Math.round(corridorMetrics.endingCashReserve).toLocaleString()}`,
      subline: `${corridorMetrics.originStop.stateCode} → ${corridorMetrics.destStop.stateCode} (${corridorMetrics.totalRouteMiles.toLocaleString()} mi @ $${corridorMetrics.avgCorridorGasPrice.toFixed(2)}/gal avg)`,
      kpis: [
        { label: 'Route Distance', value: `${corridorMetrics.totalRouteMiles.toLocaleString()} mi`, tone: 'neutral' },
        { label: 'Net Transit Fuel', value: `$${Math.round(corridorMetrics.netTransitFuelCost).toLocaleString()}`, tone: 'primary' },
        { label: `${corridorCalc.tripWeeks}-Wk Cash End`, value: `$${Math.round(corridorMetrics.endingCashReserve).toLocaleString()}`, tone: 'secondary' },
        { label: '0-Income Runway', value: `${corridorMetrics.zeroIncomeRunwayWeeks.toFixed(1)} wks`, tone: 'ink' },
      ],
      inputsSnapshot: {
        originStopId: corridorCalc.originStopId,
        destStopId: corridorCalc.destStopId,
        roundTrip: corridorCalc.roundTrip,
        startingSavings: corridorCalc.startingSavings,
        tripWeeks: corridorCalc.tripWeeks,
        workdaysPerWeek: corridorCalc.workdaysPerWeek,
        backhaulPerLeg: corridorCalc.backhaulPerLeg,
      },
      outputsSnapshot: {
        totalRouteMiles: corridorMetrics.totalRouteMiles,
        transitFuelCost: Number(corridorMetrics.transitFuelCost.toFixed(2)),
        netTransitFuelCost: Number(corridorMetrics.netTransitFuelCost.toFixed(2)),
        endingCashReserve: Math.round(corridorMetrics.endingCashReserve),
        zeroIncomeRunwayWeeks: Number(corridorMetrics.zeroIncomeRunwayWeeks.toFixed(1)),
      },
    };
  }

  if (activeCalculator === 'mileage') {
    return {
      calculatorId: 'mileage',
      calculatorTitle: meta.title,
      shortLabel: meta.shortLabel,
      headlineLabel: 'Measured Real-World MPG',
      headlineValue: `${mileageMetrics.measuredMpg > 0 ? mileageMetrics.measuredMpg.toFixed(1) : budget.mpg} MPG`,
      subline: `${mileageMetrics.totalMilesDriven.toLocaleString()} total mi (${mileageMetrics.totalWorkMiles.toLocaleString()} work / ${mileageMetrics.totalPersonalMiles.toLocaleString()} personal) · $${mileageMetrics.weightedAvgPricePerGal.toFixed(2)}/gal avg`,
      kpis: [
        { label: 'Total Miles', value: `${mileageMetrics.totalMilesDriven.toLocaleString()} mi`, tone: 'neutral' },
        { label: 'Work / Personal', value: `${mileageMetrics.totalWorkMiles} / ${mileageMetrics.totalPersonalMiles} mi`, tone: 'secondary' },
        { label: 'Fuel Spent', value: `$${mileageMetrics.totalFuelSpent.toFixed(2)}`, tone: 'primary' },
        { label: `${mileageCalc.currentTankLevel} Tank Left`, value: `~${Math.round(mileageMetrics.estimatedMilesRemaining)} mi`, tone: 'ink' },
      ],
      inputsSnapshot: {
        tankCapacityGal: mileageCalc.tankCapacityGal,
        currentTankLevel: mileageCalc.currentTankLevel,
        fillUpCount: mileageCalc.entries.length,
        latestLocation: mileageCalc.entries[0]?.location ?? stopName,
        latestPricePerGal: mileageCalc.entries[0]?.pricePerGal ?? budget.gasPrice,
      },
      outputsSnapshot: {
        totalMilesDriven: mileageMetrics.totalMilesDriven,
        totalWorkMiles: mileageMetrics.totalWorkMiles,
        totalPersonalMiles: mileageMetrics.totalPersonalMiles,
        totalGallons: Number(mileageMetrics.totalGallons.toFixed(2)),
        totalFuelSpent: Number(mileageMetrics.totalFuelSpent.toFixed(2)),
        measuredMpg: Number(mileageMetrics.measuredMpg.toFixed(2)),
        weightedAvgPricePerGal: Number(mileageMetrics.weightedAvgPricePerGal.toFixed(3)),
        totalIrsWriteOff: Number(mileageMetrics.totalIrsWriteOff.toFixed(2)),
      },
    };
  }

  // gigmix
  return {
    calculatorId: 'gigmix',
    calculatorTitle: meta.title,
    shortLabel: meta.shortLabel,
    headlineLabel: 'Monthly Mix Net Take-Home',
    headlineValue: `$${Math.round(gigMixMetrics.monthlyNetDirect).toLocaleString()}/mo`,
    subline: `${gigMixMetrics.totalHours.toFixed(0)} hrs · ${gigMixMetrics.totalMiles} mi · $${gigMixMetrics.trueNetHourly.toFixed(2)}/hr true net · ${Math.round(gigMixMetrics.coveragePct)}% of survival floor`,
    kpis: [
      { label: 'Mix Gross', value: `$${Math.round(gigMixMetrics.grossMonthly).toLocaleString()}/mo`, tone: 'neutral' },
      { label: 'Net After Fuel', value: `$${Math.round(gigMixMetrics.monthlyNetDirect).toLocaleString()}/mo`, tone: 'secondary' },
      { label: 'True Net Rate', value: `$${gigMixMetrics.trueNetHourly.toFixed(2)}/hr`, tone: 'primary' },
      { label: 'Floor Coverage', value: `${Math.round(gigMixMetrics.coveragePct)}%`, tone: 'ink' },
    ],
    inputsSnapshot: {
      anchorShiftsPerMo: gigMixCalc.anchorShiftsPerMo,
      remoteHoursPerMo: gigMixCalc.remoteHoursPerMo,
      inspectionJobsPerMo: gigMixCalc.inspectionJobsPerMo,
      skilledJobsPerMo: gigMixCalc.skilledJobsPerMo,
      payoutFeePct: gigMixCalc.payoutFeePct,
    },
    outputsSnapshot: {
      grossMonthly: Math.round(gigMixMetrics.grossMonthly),
      totalHours: Number(gigMixMetrics.totalHours.toFixed(1)),
      totalMiles: gigMixMetrics.totalMiles,
      monthlyNetDirect: Math.round(gigMixMetrics.monthlyNetDirect),
      trueNetHourly: Number(gigMixMetrics.trueNetHourly.toFixed(2)),
      coveragePct: Math.round(gigMixMetrics.coveragePct),
    },
  };
}

export function buildPublishedCalculatorBridge(
  params: BridgeBuildParams
): PublishedCalculatorBridge {
  const savedAt = params.savedAt || new Date().toISOString();
  const summary = buildPublishedCalculatorSummary(params);
  return {
    activeCalculator: params.activeCalculator,
    savedAt,
    label: params.label?.trim() || `${summary.calculatorTitle} — ${params.stopName}`,
    summary,
    budget: { ...params.budget },
    includePupsInCore: params.includePupsInCore,
    dailyBlocks: params.dailyBlocks.map((b) => ({ ...b })),
    taxCalc: {
      ...params.taxCalc,
      stateStops: params.taxCalc.stateStops.map((s) => ({ ...s })),
    },
    lodgingCalc: { ...params.lodgingCalc },
    corridorCalc: { ...params.corridorCalc },
    gigMixCalc: { ...params.gigMixCalc },
    mileageCalc: {
      ...params.mileageCalc,
      entries: params.mileageCalc.entries.map((e) => ({ ...e })),
    },
  };
}

export function buildSnapshotFromBridge(
  bridge: PublishedCalculatorBridge,
  stopName: string,
  pinToPublic = true
): CalculatorSnapshot {
  const metrics = computeCoreMetrics(
    bridge.budget,
    bridge.includePupsInCore,
    bridge.dailyBlocks
  );
  return {
    id: 'snap-' + Date.now(),
    label: bridge.label || `${bridge.summary.calculatorTitle} (${stopName})`,
    createdAt: bridge.savedAt,
    stopName,
    calculatorId: bridge.activeCalculator,
    calculatorTitle: bridge.summary.calculatorTitle,
    headlineLabel: bridge.summary.headlineLabel,
    headlineValue: bridge.summary.headlineValue,
    mpg: bridge.budget.mpg,
    gasPrice: Number(bridge.budget.gasPrice.toFixed(2)),
    coreSurvival: Math.round(metrics.totalCoreSurvival),
    pupMonthly: Math.round(metrics.pupMonthlyTotal),
    workdaysToBreakEven: metrics.canBreakEven
      ? Number(metrics.workdaysToBreakEven.toFixed(1))
      : 99,
    freedomMargin: Math.round(metrics.freedomMargin),
    netAfterPersonal: Math.round(metrics.netAfterPersonal),
    dailyGross: Math.round(metrics.dailyGross),
    dailyNet: Math.round(metrics.dailyNetDirect),
    twelveWkSaved: Math.round(metrics.twelveWkImpulseSaved),
    pinnedToPublic: pinToPublic,
  };
}

export function createDefaultCalculatorBridge(): PublishedCalculatorBridge {
  return buildPublishedCalculatorBridge({
    activeCalculator: 'survival',
    savedAt: '2026-12-01T18:00:00.000Z',
    label: 'Bucks Co. Launch Floor (Solo + Rigatoni & Penne)',
    stopName: 'Bucks County, PA',
    budget: DEFAULT_BUDGET,
    includePupsInCore: true,
    dailyBlocks: DEFAULT_DAILY_BLOCKS,
    taxCalc: DEFAULT_TAX_CALC,
    lodgingCalc: DEFAULT_LODGING_CALC,
    corridorCalc: DEFAULT_CORRIDOR_CALC,
    gigMixCalc: DEFAULT_GIG_MIX_CALC,
    mileageCalc: DEFAULT_MILEAGE_CALC,
  });
}
