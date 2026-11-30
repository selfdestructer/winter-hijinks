import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CORRIDOR_STOPS, DEFAULT_PHOTO_JOURNAL } from '../data/corridorStops';
import { DEFAULT_DAILY_BLOCKS } from '../data/platforms';
import type { BudgetState, CorridorStop, CrewProfile, DailyBlock, PhotoJournalEntry } from '../data/types';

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

export const DEFAULT_CREW: CrewProfile = {
  pupOneName: 'Rigatoni',
  pupTwoName: 'Penne',
  rigName: '30-MPG Southbound Rig',
  departureTown: 'Bucks County, PA',
  targetDepartureNote: 'Outrunning PA winter ASAP — heading south with steady non-courier cash flow',
};

interface DerivedMetrics {
  fuelPerMile: number;
  totalMiles: number;
  monthlyFuel: number;
  soloCoreSurvival: number;
  pupMonthlyTotal: number;
  totalCoreSurvival: number;
  weeklyImpulseLeak: number;
  monthlyImpulseLeak: number;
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
  workdaysToBreakEven: number;
  freeDaysPerMonth: number;
}

interface AppContextValue {
  budget: BudgetState;
  setBudget: React.Dispatch<React.SetStateAction<BudgetState>>;
  updateBudgetField: <K extends keyof BudgetState>(key: K, value: BudgetState[K]) => void;
  resetBudget: () => void;
  includePupsInCore: boolean;
  setIncludePupsInCore: React.Dispatch<React.SetStateAction<boolean>>;
  dailyBlocks: DailyBlock[];
  setDailyBlocks: React.Dispatch<React.SetStateAction<DailyBlock[]>>;
  resetDailyBlocks: () => void;
  activeStopIndex: number;
  setActiveStopIndex: React.Dispatch<React.SetStateAction<number>>;
  activeStop: CorridorStop;
  thawSouthStep: () => void;
  snowEnabled: boolean;
  setSnowEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  crew: CrewProfile;
  setCrew: React.Dispatch<React.SetStateAction<CrewProfile>>;
  photos: PhotoJournalEntry[];
  addUserPhoto: (entry: PhotoJournalEntry) => void;
  removeUserPhoto: (id: string) => void;
  checkedIds: string[];
  toggleChecklistItem: (id: string) => void;
  clearChecklist: () => void;
  metrics: DerivedMetrics;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function loadArrayStorage<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [budget, setBudget] = useState<BudgetState>(() =>
    loadStorage('tr_budget_v2', DEFAULT_BUDGET)
  );
  const [includePupsInCore, setIncludePupsInCore] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem('tr_include_pups_v2');
      return v === null ? true : JSON.parse(v);
    } catch {
      return true;
    }
  });
  const [dailyBlocks, setDailyBlocks] = useState<DailyBlock[]>(() =>
    loadArrayStorage('tr_daily_blocks_v2', DEFAULT_DAILY_BLOCKS)
  );
  const [activeStopIndex, setActiveStopIndex] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem('tr_stop_idx_v2') ?? '0');
      return Number.isFinite(v) && v >= 0 && v < CORRIDOR_STOPS.length ? v : 0;
    } catch {
      return 0;
    }
  });
  const [snowEnabled, setSnowEnabled] = useState<boolean>(true);
  const [crew, setCrew] = useState<CrewProfile>(() =>
    loadStorage('wh_crew_v3', DEFAULT_CREW)
  );
  const [userPhotos, setUserPhotos] = useState<PhotoJournalEntry[]>(() =>
    loadArrayStorage('tr_user_photos_v2', [])
  );
  const [checkedIds, setCheckedIds] = useState<string[]>(() =>
    loadArrayStorage('tr_checklist_v2', ['c4', 'c9'])
  );

  useEffect(() => {
    try {
      localStorage.setItem('tr_budget_v2', JSON.stringify(budget));
    } catch {}
  }, [budget]);

  useEffect(() => {
    try {
      localStorage.setItem('tr_include_pups_v2', JSON.stringify(includePupsInCore));
    } catch {}
  }, [includePupsInCore]);

  useEffect(() => {
    try {
      localStorage.setItem('tr_daily_blocks_v2', JSON.stringify(dailyBlocks));
    } catch {}
  }, [dailyBlocks]);

  useEffect(() => {
    try {
      localStorage.setItem('tr_stop_idx_v2', String(activeStopIndex));
    } catch {}
  }, [activeStopIndex]);

  useEffect(() => {
    try {
      localStorage.setItem('tr_crew_v2', JSON.stringify(crew));
    } catch {}
  }, [crew]);

  useEffect(() => {
    try {
      localStorage.setItem('tr_user_photos_v2', JSON.stringify(userPhotos));
    } catch {}
  }, [userPhotos]);

  useEffect(() => {
    try {
      localStorage.setItem('tr_checklist_v2', JSON.stringify(checkedIds));
    } catch {}
  }, [checkedIds]);

  const activeStop = CORRIDOR_STOPS[activeStopIndex] ?? CORRIDOR_STOPS[0];

  const updateBudgetField = <K extends keyof BudgetState>(key: K, value: BudgetState[K]) => {
    setBudget((prev) => ({ ...prev, [key]: value }));
  };

  const resetBudget = () => setBudget(DEFAULT_BUDGET);
  const resetDailyBlocks = () => setDailyBlocks(DEFAULT_DAILY_BLOCKS);

  const thawSouthStep = () => {
    setActiveStopIndex((prev) => (prev < 6 ? prev + 1 : 0));
  };

  const addUserPhoto = (entry: PhotoJournalEntry) => {
    setUserPhotos((prev) => [entry, ...prev].slice(0, 8));
  };

  const removeUserPhoto = (id: string) => {
    setUserPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleChecklistItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const clearChecklist = () => setCheckedIds([]);

  const photos = useMemo(
    () => [...userPhotos, ...DEFAULT_PHOTO_JOURNAL],
    [userPhotos]
  );

  const metrics = useMemo<DerivedMetrics>(() => {
    const fuelPerMile = budget.gasPrice / Math.max(10, budget.mpg);
    const totalMiles = budget.transitMiles + budget.localMiles;
    const monthlyFuel = totalMiles * fuelPerMile;

    const soloCoreSurvival =
      budget.lodging +
      monthlyFuel +
      budget.maintReserve +
      budget.insurance +
      budget.food +
      budget.phoneData +
      budget.laundry;

    const pupMonthlyTotal =
      budget.pupFoodTreats + budget.pupVetReserve + budget.pupGearCare;

    const totalCoreSurvival =
      soloCoreSurvival + (includePupsInCore ? pupMonthlyTotal : 0);

    const leakPerStop = Math.max(0, budget.unplannedSpendPerStop - budget.firewallCapPerStop);
    const weeklyImpulseLeak = budget.fuelStopsPerWeek * leakPerStop;
    const monthlyImpulseLeak = weeklyImpulseLeak * 4.33;
    const twelveWkImpulseSaved = weeklyImpulseLeak * 12;
    const annualImpulseSaved = weeklyImpulseLeak * 52;

    const totalFunAndImpulse =
      monthlyImpulseLeak + budget.sightseeingFun + budget.souvenirs;

    const freedomMargin = budget.income - totalCoreSurvival;
    const freedomRate = budget.income > 0 ? (freedomMargin / budget.income) * 100 : 0;
    const netAfterPersonal = freedomMargin - totalFunAndImpulse;

    const legacyDrivingCost = totalMiles * 0.38;
    const savingsVsLegacy = legacyDrivingCost - (monthlyFuel + budget.maintReserve);
    const monthlyIrsDeduction = budget.localMiles * 0.76;

    const dailyGross = dailyBlocks.reduce((acc, b) => acc + b.gross, 0);
    const dailyHours = dailyBlocks.reduce((acc, b) => acc + b.hours, 0);
    const dailyMiles = dailyBlocks.reduce((acc, b) => acc + b.miles, 0);
    const dailyDirectFuel = dailyMiles * fuelPerMile;
    const dailyBenchmarkCost = dailyMiles * 0.38;
    const dailyNetDirect = dailyGross - dailyDirectFuel;
    const dailyNetPostIns = dailyNetDirect - budget.insurance / 20;
    const dailyNetBenchmark = dailyGross - dailyBenchmarkCost;

    const workdaysToBreakEven =
      dailyNetDirect > 0 ? totalCoreSurvival / dailyNetDirect : 0;
    const freeDaysPerMonth = Math.max(0, Math.round(30 - workdaysToBreakEven));

    return {
      fuelPerMile,
      totalMiles,
      monthlyFuel,
      soloCoreSurvival,
      pupMonthlyTotal,
      totalCoreSurvival,
      weeklyImpulseLeak,
      monthlyImpulseLeak,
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
      workdaysToBreakEven,
      freeDaysPerMonth,
    };
  }, [budget, includePupsInCore, dailyBlocks]);

  return (
    <AppContext.Provider
      value={{
        budget,
        setBudget,
        updateBudgetField,
        resetBudget,
        includePupsInCore,
        setIncludePupsInCore,
        dailyBlocks,
        setDailyBlocks,
        resetDailyBlocks,
        activeStopIndex,
        setActiveStopIndex,
        activeStop,
        thawSouthStep,
        snowEnabled,
        setSnowEnabled,
        crew,
        setCrew,
        photos,
        addUserPhoto,
        removeUserPhoto,
        checkedIds,
        toggleChecklistItem,
        clearChecklist,
        metrics,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
