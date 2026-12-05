import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CORRIDOR_STOPS, DEFAULT_PHOTO_JOURNAL } from '../data/corridorStops';
import { DEFAULT_DAILY_BLOCKS } from '../data/platforms';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import type {
  BlogPost,
  BudgetState,
  CalculatorId,
  CalculatorSnapshot,
  CorridorCalcState,
  CorridorStop,
  CrewProfile,
  DailyBlock,
  GigMixCalcState,
  LodgingCalcState,
  MileageCalcState,
  PhotoJournalEntry,
  PublishedCalculatorBridge,
  SiteContentPayload,
  TaxCalcState,
  TripLogEntry,
} from '../data/types';
import {
  buildPublishedCalculatorBridge,
  buildSnapshotFromBridge,
  computeCoreMetrics,
  computeCorridorMetrics,
  computeGigMixMetrics,
  computeLodgingMetrics,
  computeMileageMetrics,
  computeTaxMetrics,
  createDefaultCalculatorBridge,
  DEFAULT_BUDGET,
  DEFAULT_CORRIDOR_CALC,
  DEFAULT_GIG_MIX_CALC,
  DEFAULT_LODGING_CALC,
  DEFAULT_MILEAGE_CALC,
  DEFAULT_TAX_CALC,
  IRS_MILEAGE_RATE_2026_H1,
  IRS_MILEAGE_RATE_2026_H2,
  type CorridorDerivedMetrics,
  type DerivedMetrics,
  type GigMixDerivedMetrics,
  type LodgingDerivedMetrics,
  type MileageDerivedMetrics,
  type TaxDerivedMetrics,
} from '../utils/calculatorEngine';

export {
  DEFAULT_BUDGET,
  DEFAULT_CORRIDOR_CALC,
  DEFAULT_GIG_MIX_CALC,
  DEFAULT_LODGING_CALC,
  DEFAULT_MILEAGE_CALC,
  DEFAULT_TAX_CALC,
  IRS_MILEAGE_RATE_2026_H1,
  IRS_MILEAGE_RATE_2026_H2,
};
export type {
  CorridorDerivedMetrics,
  DerivedMetrics,
  GigMixDerivedMetrics,
  LodgingDerivedMetrics,
  MileageDerivedMetrics,
  TaxDerivedMetrics,
};

export const DEFAULT_CREW: CrewProfile = {
  pupOneName: 'Rigatoni',
  pupTwoName: 'Penne',
  rigName: '30-MPG Southbound Rig',
  departureTown: 'Bucks County, PA',
  targetDepartureNote:
    'Outrunning PA winter ASAP — heading south with steady non-courier cash flow',
};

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
  // Calculator 3, 4, 5, 6, 7 shared states
  taxCalc: TaxCalcState;
  setTaxCalc: React.Dispatch<React.SetStateAction<TaxCalcState>>;
  resetTaxCalc: () => void;
  lodgingCalc: LodgingCalcState;
  setLodgingCalc: React.Dispatch<React.SetStateAction<LodgingCalcState>>;
  resetLodgingCalc: () => void;
  corridorCalc: CorridorCalcState;
  setCorridorCalc: React.Dispatch<React.SetStateAction<CorridorCalcState>>;
  resetCorridorCalc: () => void;
  gigMixCalc: GigMixCalcState;
  setGigMixCalc: React.Dispatch<React.SetStateAction<GigMixCalcState>>;
  resetGigMixCalc: () => void;
  mileageCalc: MileageCalcState;
  setMileageCalc: React.Dispatch<React.SetStateAction<MileageCalcState>>;
  resetMileageCalc: () => void;
  // Derived Calculator Metrics across all 7 calculators
  metrics: DerivedMetrics;
  taxMetrics: TaxDerivedMetrics;
  lodgingMetrics: LodgingDerivedMetrics;
  corridorMetrics: CorridorDerivedMetrics;
  gigMixMetrics: GigMixDerivedMetrics;
  mileageMetrics: MileageDerivedMetrics;
  // Admin <-> Visitor <-> Sheets Bridge
  lastAdminCalculator: CalculatorId;
  setLastAdminCalculator: React.Dispatch<React.SetStateAction<CalculatorId>>;
  publishedBridge: PublishedCalculatorBridge;
  hasUnsavedBridgeChanges: boolean;
  saveAndPublishCalculatorBridge: (
    calcId?: CalculatorId,
    options?: { label?: string; pinSnapshot?: boolean }
  ) => { bridge: PublishedCalculatorBridge; snapshot: CalculatorSnapshot };
  resetCalculatorsToPublished: () => void;
  // Route & Crew
  activeStopIndex: number;
  setActiveStopIndex: React.Dispatch<React.SetStateAction<number>>;
  activeStop: CorridorStop;
  thawSouthStep: () => void;
  snowEnabled: boolean;
  setSnowEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  crew: CrewProfile;
  setCrew: React.Dispatch<React.SetStateAction<CrewProfile>>;
  // Media & Dual-Target Gallery
  allMedia: PhotoJournalEntry[];
  photos: PhotoJournalEntry[];
  addUserPhoto: (entry: PhotoJournalEntry) => void;
  updateMediaItem: (id: string, patch: Partial<PhotoJournalEntry>) => void;
  togglePhotoInGallery: (id: string) => void;
  removeUserPhoto: (id: string) => void;
  // Checklist
  checkedIds: string[];
  toggleChecklistItem: (id: string) => void;
  clearChecklist: () => void;
  // Studio & Public Content (Posts, Trip Logs, Calculator Snapshots)
  posts: BlogPost[];
  upsertPost: (post: BlogPost) => void;
  deletePost: (id: string) => void;
  togglePostStatus: (id: string) => void;
  togglePostFamily: (id: string) => void;
  tripLogs: TripLogEntry[];
  addTripLog: (entry: TripLogEntry) => void;
  updateTripLog: (entry: TripLogEntry) => void;
  deleteTripLog: (id: string) => void;
  snapshots: CalculatorSnapshot[];
  pinnedSnapshot: CalculatorSnapshot | null;
  captureSnapshot: (
    label?: string,
    pinToPublic?: boolean,
    calcId?: CalculatorId
  ) => CalculatorSnapshot;
  togglePinSnapshot: (id: string) => void;
  deleteSnapshot: (id: string) => void;
  buildSiteContentPayload: (includeDrafts?: boolean) => SiteContentPayload;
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

function loadBridgeStorage(fallback: PublishedCalculatorBridge): PublishedCalculatorBridge {
  try {
    const raw = localStorage.getItem('wh_published_calc_bridge_v1');
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PublishedCalculatorBridge>;
    if (!parsed || !parsed.activeCalculator || !parsed.summary || !parsed.budget) {
      return fallback;
    }
    return {
      ...fallback,
      ...parsed,
      budget: { ...DEFAULT_BUDGET, ...parsed.budget },
      dailyBlocks: Array.isArray(parsed.dailyBlocks) ? parsed.dailyBlocks : DEFAULT_DAILY_BLOCKS,
      taxCalc: {
        ...DEFAULT_TAX_CALC,
        ...(parsed.taxCalc ?? {}),
        stateStops: Array.isArray(parsed.taxCalc?.stateStops)
          ? parsed.taxCalc.stateStops
          : DEFAULT_TAX_CALC.stateStops,
      },
      lodgingCalc: { ...DEFAULT_LODGING_CALC, ...(parsed.lodgingCalc ?? {}) },
      corridorCalc: { ...DEFAULT_CORRIDOR_CALC, ...(parsed.corridorCalc ?? {}) },
      gigMixCalc: { ...DEFAULT_GIG_MIX_CALC, ...(parsed.gigMixCalc ?? {}) },
      mileageCalc: {
        ...DEFAULT_MILEAGE_CALC,
        ...(parsed.mileageCalc ?? {}),
        entries: Array.isArray(parsed.mileageCalc?.entries)
          ? parsed.mileageCalc.entries
          : DEFAULT_MILEAGE_CALC.entries,
      },
    };
  } catch {
    return fallback;
  }
}

function mergeByIdWithRemote<T extends { id: string }>(
  localItems: T[],
  remoteItems: T[],
  deletedIds: string[],
  hasLocalStorageKey: boolean
): T[] {
  const deletedSet = new Set(deletedIds);
  if (!hasLocalStorageKey) {
    return remoteItems.filter((item) => !deletedSet.has(item.id));
  }
  const existingIds = new Set(localItems.map((item) => item.id));
  const newFromRemote = remoteItems.filter(
    (item) => !existingIds.has(item.id) && !deletedSet.has(item.id)
  );
  return [...localItems, ...newFromRemote];
}

function parseIsoMs(iso?: string | null): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const defaultBridge = useMemo(
    () => DEFAULT_SITE_CONTENT.calculatorBridge ?? createDefaultCalculatorBridge(),
    []
  );

  const [publishedBridge, setPublishedBridge] = useState<PublishedCalculatorBridge>(() =>
    loadBridgeStorage(defaultBridge)
  );

  const [lastAdminCalculator, setLastAdminCalculator] = useState<CalculatorId>(() => {
    try {
      const raw = localStorage.getItem('wh_last_admin_calc_v1') as CalculatorId | null;
      if (
        raw &&
        ['survival', 'daily', 'tax', 'lodging', 'corridor', 'gigmix', 'mileage'].includes(
          raw
        )
      ) {
        return raw;
      }
      return loadBridgeStorage(defaultBridge).activeCalculator;
    } catch {
      return defaultBridge.activeCalculator;
    }
  });

  const [budget, setBudget] = useState<BudgetState>(() =>
    loadStorage('tr_budget_v2', defaultBridge.budget)
  );
  const [includePupsInCore, setIncludePupsInCore] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem('tr_include_pups_v2');
      return v === null ? defaultBridge.includePupsInCore : JSON.parse(v);
    } catch {
      return defaultBridge.includePupsInCore;
    }
  });
  const [dailyBlocks, setDailyBlocks] = useState<DailyBlock[]>(() =>
    loadArrayStorage('tr_daily_blocks_v2', defaultBridge.dailyBlocks)
  );
  const [taxCalc, setTaxCalc] = useState<TaxCalcState>(() => {
    const loaded = loadStorage('wh_tax_calc_v1', defaultBridge.taxCalc);
    return {
      ...loaded,
      stateStops: Array.isArray(loaded.stateStops)
        ? loaded.stateStops
        : DEFAULT_TAX_CALC.stateStops,
    };
  });
  const [lodgingCalc, setLodgingCalc] = useState<LodgingCalcState>(() =>
    loadStorage('wh_lodging_calc_v1', defaultBridge.lodgingCalc)
  );
  const [corridorCalc, setCorridorCalc] = useState<CorridorCalcState>(() =>
    loadStorage('wh_corridor_calc_v1', defaultBridge.corridorCalc)
  );
  const [gigMixCalc, setGigMixCalc] = useState<GigMixCalcState>(() =>
    loadStorage('wh_gigmix_calc_v1', defaultBridge.gigMixCalc)
  );
  const [mileageCalc, setMileageCalc] = useState<MileageCalcState>(() => {
    const loaded = loadStorage('wh_mileage_calc_v1', defaultBridge.mileageCalc);
    return {
      ...loaded,
      entries: Array.isArray(loaded.entries)
        ? loaded.entries
        : DEFAULT_MILEAGE_CALC.entries,
    };
  });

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
    loadArrayStorage('tr_user_photos_v2', DEFAULT_SITE_CONTENT.galleryPhotos)
  );
  const [hiddenDefaultGalleryIds, setHiddenDefaultGalleryIds] = useState<string[]>(() =>
    loadArrayStorage('wh_hidden_gallery_ids_v1', [])
  );
  const [checkedIds, setCheckedIds] = useState<string[]>(() =>
    loadArrayStorage('tr_checklist_v2', ['c4', 'c9'])
  );

  // Studio & Public Site Content State
  const [deletedIds, setDeletedIds] = useState<string[]>(() =>
    loadArrayStorage('wh_deleted_ids_v1', [])
  );
  const [posts, setPosts] = useState<BlogPost[]>(() =>
    loadArrayStorage('wh_posts_v1', DEFAULT_SITE_CONTENT.posts)
  );
  const [tripLogs, setTripLogs] = useState<TripLogEntry[]>(() =>
    loadArrayStorage('wh_triplogs_v1', DEFAULT_SITE_CONTENT.tripLogs)
  );
  const [snapshots, setSnapshots] = useState<CalculatorSnapshot[]>(() =>
    loadArrayStorage('wh_snapshots_v1', DEFAULT_SITE_CONTENT.snapshots)
  );

  // Load public/content/site-content.json on mount & sync published calculator bridge for visitors
  useEffect(() => {
    let cancelled = false;
    const hasLocalPosts = localStorage.getItem('wh_posts_v1') !== null;
    const hasLocalLogs = localStorage.getItem('wh_triplogs_v1') !== null;
    const hasLocalSnaps = localStorage.getItem('wh_snapshots_v1') !== null;
    const hasLocalPhotos = localStorage.getItem('tr_user_photos_v2') !== null;

    fetch('/content/site-content.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((remote: Partial<SiteContentPayload> | null) => {
        if (cancelled || !remote) return;
        const currentDeleted = loadArrayStorage<string>('wh_deleted_ids_v1', []);

        if (Array.isArray(remote.posts)) {
          setPosts((prev) =>
            mergeByIdWithRemote(prev, remote.posts!, currentDeleted, hasLocalPosts)
          );
        }
        if (Array.isArray(remote.tripLogs)) {
          setTripLogs((prev) =>
            mergeByIdWithRemote(prev, remote.tripLogs!, currentDeleted, hasLocalLogs)
          );
        }
        if (Array.isArray(remote.snapshots)) {
          setSnapshots((prev) =>
            mergeByIdWithRemote(prev, remote.snapshots!, currentDeleted, hasLocalSnaps)
          );
        }
        if (Array.isArray(remote.galleryPhotos) && remote.galleryPhotos.length > 0) {
          setUserPhotos((prev) =>
            mergeByIdWithRemote(prev, remote.galleryPhotos!, currentDeleted, hasLocalPhotos)
          );
        }

        // Sync published calculator bridge if remote has a newer Admin save!
        if (remote.calculatorBridge && remote.calculatorBridge.savedAt) {
          const remoteMs = parseIsoMs(remote.calculatorBridge.savedAt);
          const lastSyncedMs = parseIsoMs(localStorage.getItem('wh_synced_calc_at_v1'));
          const currentLocalBridge = loadBridgeStorage(defaultBridge);
          const localBridgeMs = parseIsoMs(currentLocalBridge.savedAt);

          if (remoteMs > lastSyncedMs && remoteMs >= localBridgeMs) {
            const rb: PublishedCalculatorBridge = {
              ...defaultBridge,
              ...remote.calculatorBridge,
              budget: { ...DEFAULT_BUDGET, ...remote.calculatorBridge.budget },
              dailyBlocks: Array.isArray(remote.calculatorBridge.dailyBlocks)
                ? remote.calculatorBridge.dailyBlocks
                : DEFAULT_DAILY_BLOCKS,
              taxCalc: {
                ...DEFAULT_TAX_CALC,
                ...(remote.calculatorBridge.taxCalc ?? {}),
                stateStops: Array.isArray(remote.calculatorBridge.taxCalc?.stateStops)
                  ? remote.calculatorBridge.taxCalc.stateStops
                  : DEFAULT_TAX_CALC.stateStops,
              },
              lodgingCalc: {
                ...DEFAULT_LODGING_CALC,
                ...(remote.calculatorBridge.lodgingCalc ?? {}),
              },
              corridorCalc: {
                ...DEFAULT_CORRIDOR_CALC,
                ...(remote.calculatorBridge.corridorCalc ?? {}),
              },
              gigMixCalc: {
                ...DEFAULT_GIG_MIX_CALC,
                ...(remote.calculatorBridge.gigMixCalc ?? {}),
              },
              mileageCalc: {
                ...DEFAULT_MILEAGE_CALC,
                ...(remote.calculatorBridge.mileageCalc ?? {}),
                entries: Array.isArray(remote.calculatorBridge.mileageCalc?.entries)
                  ? remote.calculatorBridge.mileageCalc.entries
                  : DEFAULT_MILEAGE_CALC.entries,
              },
            };

            setPublishedBridge(rb);
            setLastAdminCalculator(rb.activeCalculator);
            setBudget(rb.budget);
            setIncludePupsInCore(rb.includePupsInCore);
            setDailyBlocks(rb.dailyBlocks);
            setTaxCalc(rb.taxCalc);
            setLodgingCalc(rb.lodgingCalc);
            setCorridorCalc(rb.corridorCalc);
            setGigMixCalc(rb.gigMixCalc);
            setMileageCalc(rb.mileageCalc);
            try {
              localStorage.setItem('wh_synced_calc_at_v1', rb.savedAt);
            } catch {}
          }
        }
      })
      .catch(() => {
        // Offline fallback: DEFAULT_SITE_CONTENT + localStorage already active
      });

    return () => {
      cancelled = true;
    };
  }, [defaultBridge]);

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
      localStorage.setItem('wh_tax_calc_v1', JSON.stringify(taxCalc));
    } catch {}
  }, [taxCalc]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_lodging_calc_v1', JSON.stringify(lodgingCalc));
    } catch {}
  }, [lodgingCalc]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_corridor_calc_v1', JSON.stringify(corridorCalc));
    } catch {}
  }, [corridorCalc]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_gigmix_calc_v1', JSON.stringify(gigMixCalc));
    } catch {}
  }, [gigMixCalc]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_mileage_calc_v1', JSON.stringify(mileageCalc));
    } catch {}
  }, [mileageCalc]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_last_admin_calc_v1', lastAdminCalculator);
    } catch {}
  }, [lastAdminCalculator]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_published_calc_bridge_v1', JSON.stringify(publishedBridge));
    } catch {}
  }, [publishedBridge]);

  useEffect(() => {
    try {
      localStorage.setItem('tr_stop_idx_v2', String(activeStopIndex));
    } catch {}
  }, [activeStopIndex]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_crew_v3', JSON.stringify(crew));
    } catch {}
  }, [crew]);

  useEffect(() => {
    try {
      localStorage.setItem('tr_user_photos_v2', JSON.stringify(userPhotos));
    } catch {}
  }, [userPhotos]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_hidden_gallery_ids_v1', JSON.stringify(hiddenDefaultGalleryIds));
    } catch {}
  }, [hiddenDefaultGalleryIds]);

  useEffect(() => {
    try {
      localStorage.setItem('tr_checklist_v2', JSON.stringify(checkedIds));
    } catch {}
  }, [checkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_deleted_ids_v1', JSON.stringify(deletedIds));
    } catch {}
  }, [deletedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_posts_v1', JSON.stringify(posts));
    } catch {}
  }, [posts]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_triplogs_v1', JSON.stringify(tripLogs));
    } catch {}
  }, [tripLogs]);

  useEffect(() => {
    try {
      localStorage.setItem('wh_snapshots_v1', JSON.stringify(snapshots));
    } catch {}
  }, [snapshots]);

  const activeStop = CORRIDOR_STOPS[activeStopIndex] ?? CORRIDOR_STOPS[0];

  const updateBudgetField = <K extends keyof BudgetState>(key: K, value: BudgetState[K]) => {
    setBudget((prev) => ({ ...prev, [key]: value }));
  };

  const resetBudget = () => setBudget(DEFAULT_BUDGET);
  const resetDailyBlocks = () => setDailyBlocks(DEFAULT_DAILY_BLOCKS);
  const resetTaxCalc = () => setTaxCalc(DEFAULT_TAX_CALC);
  const resetLodgingCalc = () => setLodgingCalc(DEFAULT_LODGING_CALC);
  const resetCorridorCalc = () => setCorridorCalc(DEFAULT_CORRIDOR_CALC);
  const resetGigMixCalc = () => setGigMixCalc(DEFAULT_GIG_MIX_CALC);
  const resetMileageCalc = () => setMileageCalc(DEFAULT_MILEAGE_CALC);

  const thawSouthStep = () => {
    setActiveStopIndex((prev) => (prev < 6 ? prev + 1 : 0));
  };

  // Media & Dual-Target Gallery CRUD
  const addUserPhoto = (entry: PhotoJournalEntry) => {
    const normalized: PhotoJournalEntry = {
      ...entry,
      isUserUpload: entry.isUserUpload ?? true,
      inGallery: entry.inGallery ?? true,
    };
    setUserPhotos((prev) =>
      [normalized, ...prev.filter((p) => p.id !== normalized.id)].slice(0, 60)
    );
  };

  const updateMediaItem = (id: string, patch: Partial<PhotoJournalEntry>) => {
    setUserPhotos((prev) => {
      const existsInUser = prev.some((p) => p.id === id);
      if (existsInUser) {
        return prev.map((p) => (p.id === id ? { ...p, ...patch } : p));
      }
      const baseDefault = DEFAULT_PHOTO_JOURNAL.find((p) => p.id === id);
      if (baseDefault) {
        return [{ ...baseDefault, ...patch }, ...prev];
      }
      return prev;
    });
  };

  const togglePhotoInGallery = (id: string) => {
    const inUser = userPhotos.find((p) => p.id === id);
    if (inUser) {
      setUserPhotos((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, inGallery: p.inGallery === false ? true : false } : p
        )
      );
      return;
    }
    setHiddenDefaultGalleryIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const removeUserPhoto = (id: string) => {
    setDeletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setUserPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleChecklistItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const clearChecklist = () => setCheckedIds([]);

  const allMedia = useMemo<PhotoJournalEntry[]>(() => {
    const userMap = new Map(userPhotos.map((p) => [p.id, p]));
    const defaultMapped = DEFAULT_PHOTO_JOURNAL.filter((d) => !userMap.has(d.id)).map(
      (d) => ({
        ...d,
        inGallery: !hiddenDefaultGalleryIds.includes(d.id),
      })
    );
    const normalizedUser = userPhotos.map((p) => ({
      ...p,
      inGallery: p.inGallery ?? true,
    }));
    return [...normalizedUser, ...defaultMapped];
  }, [userPhotos, hiddenDefaultGalleryIds]);

  const photos = useMemo<PhotoJournalEntry[]>(
    () => allMedia.filter((p) => p.inGallery !== false),
    [allMedia]
  );

  // Derived Calculator Metrics (unified engine)
  const metrics = useMemo<DerivedMetrics>(
    () => computeCoreMetrics(budget, includePupsInCore, dailyBlocks),
    [budget, includePupsInCore, dailyBlocks]
  );

  const taxMetrics = useMemo<TaxDerivedMetrics>(
    () => computeTaxMetrics(taxCalc, metrics.fuelPerMile),
    [taxCalc, metrics.fuelPerMile]
  );

  const lodgingMetrics = useMemo<LodgingDerivedMetrics>(
    () => computeLodgingMetrics(lodgingCalc),
    [lodgingCalc]
  );

  const corridorMetrics = useMemo<CorridorDerivedMetrics>(
    () => computeCorridorMetrics(corridorCalc, budget, metrics),
    [corridorCalc, budget, metrics]
  );

  const gigMixMetrics = useMemo<GigMixDerivedMetrics>(
    () => computeGigMixMetrics(gigMixCalc, metrics),
    [gigMixCalc, metrics]
  );

  const mileageMetrics = useMemo<MileageDerivedMetrics>(
    () => computeMileageMetrics(mileageCalc, budget.mpg),
    [mileageCalc, budget.mpg]
  );

  // Detect if current interactive calculator state differs from publishedBridge
  const hasUnsavedBridgeChanges = useMemo(() => {
    if (lastAdminCalculator !== publishedBridge.activeCalculator) return true;
    if (includePupsInCore !== publishedBridge.includePupsInCore) return true;
    if (JSON.stringify(budget) !== JSON.stringify(publishedBridge.budget)) return true;
    if (JSON.stringify(dailyBlocks) !== JSON.stringify(publishedBridge.dailyBlocks))
      return true;
    if (JSON.stringify(taxCalc) !== JSON.stringify(publishedBridge.taxCalc)) return true;
    if (JSON.stringify(lodgingCalc) !== JSON.stringify(publishedBridge.lodgingCalc))
      return true;
    if (JSON.stringify(corridorCalc) !== JSON.stringify(publishedBridge.corridorCalc))
      return true;
    if (JSON.stringify(gigMixCalc) !== JSON.stringify(publishedBridge.gigMixCalc))
      return true;
    if (JSON.stringify(mileageCalc) !== JSON.stringify(publishedBridge.mileageCalc))
      return true;
    return false;
  }, [
    lastAdminCalculator,
    includePupsInCore,
    budget,
    dailyBlocks,
    taxCalc,
    lodgingCalc,
    corridorCalc,
    gigMixCalc,
    mileageCalc,
    publishedBridge,
  ]);

  const saveAndPublishCalculatorBridge = (
    calcId?: CalculatorId,
    options?: { label?: string; pinSnapshot?: boolean }
  ) => {
    const targetCalc = calcId ?? lastAdminCalculator;
    const savedAt = new Date().toISOString();
    const bridge = buildPublishedCalculatorBridge({
      activeCalculator: targetCalc,
      savedAt,
      label: options?.label,
      stopName: activeStop.name,
      budget,
      includePupsInCore,
      dailyBlocks,
      taxCalc,
      lodgingCalc,
      corridorCalc,
      gigMixCalc,
      mileageCalc,
    });

    setLastAdminCalculator(targetCalc);
    setPublishedBridge(bridge);
    try {
      localStorage.setItem('wh_synced_calc_at_v1', savedAt);
    } catch {}

    const pinSnapshot = options?.pinSnapshot ?? true;
    const snapshot = buildSnapshotFromBridge(bridge, activeStop.name, pinSnapshot);
    setSnapshots((prev) => {
      const base = pinSnapshot ? prev.map((s) => ({ ...s, pinnedToPublic: false })) : prev;
      return [snapshot, ...base];
    });

    return { bridge, snapshot };
  };

  const resetCalculatorsToPublished = () => {
    setBudget({ ...DEFAULT_BUDGET, ...publishedBridge.budget });
    setIncludePupsInCore(publishedBridge.includePupsInCore);
    setDailyBlocks(publishedBridge.dailyBlocks.map((b) => ({ ...b })));
    setTaxCalc({
      ...DEFAULT_TAX_CALC,
      ...publishedBridge.taxCalc,
      stateStops: publishedBridge.taxCalc.stateStops.map((s) => ({ ...s })),
    });
    setLodgingCalc({ ...DEFAULT_LODGING_CALC, ...publishedBridge.lodgingCalc });
    setCorridorCalc({ ...DEFAULT_CORRIDOR_CALC, ...publishedBridge.corridorCalc });
    setGigMixCalc({ ...DEFAULT_GIG_MIX_CALC, ...publishedBridge.gigMixCalc });
    setMileageCalc({
      ...DEFAULT_MILEAGE_CALC,
      ...publishedBridge.mileageCalc,
      entries: publishedBridge.mileageCalc.entries.map((e) => ({ ...e })),
    });
  };

  // Blog Post CRUD
  const upsertPost = (post: BlogPost) => {
    setPosts((prev) => {
      const exists = prev.some((p) => p.id === post.id);
      if (exists) {
        return prev.map((p) => (p.id === post.id ? post : p));
      }
      return [post, ...prev];
    });
  };

  const deletePost = (id: string) => {
    setDeletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  const togglePostStatus = (id: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: p.status === 'published' ? 'draft' : 'published' }
          : p
      )
    );
  };

  const togglePostFamily = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, showOnFamily: !p.showOnFamily } : p))
    );
  };

  // Trip Log CRUD
  const addTripLog = (entry: TripLogEntry) => {
    setTripLogs((prev) => [entry, ...prev]);
  };

  const updateTripLog = (entry: TripLogEntry) => {
    setTripLogs((prev) => prev.map((t) => (t.id === entry.id ? entry : t)));
  };

  const deleteTripLog = (id: string) => {
    setDeletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setTripLogs((prev) => prev.filter((t) => t.id !== id));
  };

  // Calculator Snapshot CRUD
  const captureSnapshot = (
    label?: string,
    pinToPublic = false,
    calcId?: CalculatorId
  ): CalculatorSnapshot => {
    const targetCalc = calcId ?? lastAdminCalculator;
    const bridge = buildPublishedCalculatorBridge({
      activeCalculator: targetCalc,
      savedAt: new Date().toISOString(),
      label:
        label?.trim() ||
        `${activeStop.name} Floor (${crew.pupOneName} & ${crew.pupTwoName})`,
      stopName: activeStop.name,
      budget,
      includePupsInCore,
      dailyBlocks,
      taxCalc,
      lodgingCalc,
      corridorCalc,
      gigMixCalc,
      mileageCalc,
    });
    const snap = buildSnapshotFromBridge(bridge, activeStop.name, pinToPublic);
    setSnapshots((prev) => {
      const base = pinToPublic
        ? prev.map((s) => ({ ...s, pinnedToPublic: false }))
        : prev;
      return [snap, ...base];
    });
    return snap;
  };

  const togglePinSnapshot = (id: string) => {
    setSnapshots((prev) => {
      const target = prev.find((s) => s.id === id);
      const nextPinned = target ? !target.pinnedToPublic : true;
      return prev.map((s) => ({
        ...s,
        pinnedToPublic: s.id === id ? nextPinned : false,
      }));
    });
  };

  const deleteSnapshot = (id: string) => {
    setDeletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setSnapshots((prev) => prev.filter((s) => s.id !== id));
  };

  const pinnedSnapshot = useMemo(
    () => snapshots.find((s) => s.pinnedToPublic) ?? null,
    [snapshots]
  );

  const buildSiteContentPayload = (includeDrafts = false): SiteContentPayload => ({
    updatedAt: new Date().toISOString(),
    posts: includeDrafts ? posts : posts.filter((p) => p.status === 'published'),
    tripLogs,
    snapshots,
    galleryPhotos: userPhotos,
    calculatorBridge: publishedBridge,
  });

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
        taxCalc,
        setTaxCalc,
        resetTaxCalc,
        lodgingCalc,
        setLodgingCalc,
        resetLodgingCalc,
        corridorCalc,
        setCorridorCalc,
        resetCorridorCalc,
        gigMixCalc,
        setGigMixCalc,
        resetGigMixCalc,
        mileageCalc,
        setMileageCalc,
        resetMileageCalc,
        metrics,
        taxMetrics,
        lodgingMetrics,
        corridorMetrics,
        gigMixMetrics,
        mileageMetrics,
        lastAdminCalculator,
        setLastAdminCalculator,
        publishedBridge,
        hasUnsavedBridgeChanges,
        saveAndPublishCalculatorBridge,
        resetCalculatorsToPublished,
        activeStopIndex,
        setActiveStopIndex,
        activeStop,
        thawSouthStep,
        snowEnabled,
        setSnowEnabled,
        crew,
        setCrew,
        allMedia,
        photos,
        addUserPhoto,
        updateMediaItem,
        togglePhotoInGallery,
        removeUserPhoto,
        checkedIds,
        toggleChecklistItem,
        clearChecklist,
        posts,
        upsertPost,
        deletePost,
        togglePostStatus,
        togglePostFamily,
        tripLogs,
        addTripLog,
        updateTripLog,
        deleteTripLog,
        snapshots,
        pinnedSnapshot,
        captureSnapshot,
        togglePinSnapshot,
        deleteSnapshot,
        buildSiteContentPayload,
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
