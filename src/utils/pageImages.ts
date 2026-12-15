import { useSyncExternalStore } from 'react';

export type PageImageSlot = 'homeHero' | 'familyHero' | 'winterHubsBanner';

export interface PageImageSlotMeta {
  slot: PageImageSlot;
  label: string;
  pagePath: string;
  defaultUrl: string;
  description: string;
}

export const PAGE_IMAGE_SLOTS: PageImageSlotMeta[] = [
  {
    slot: 'homeHero',
    label: 'Home Page Hero',
    pagePath: '/',
    defaultUrl: '/images/hero-snow-to-sun.jpg',
    description: 'Main hero banner at the top of the Home page.',
  },
  {
    slot: 'familyHero',
    label: 'For My Family Hero (Rigatoni & Penne)',
    pagePath: '/family',
    defaultUrl: '/images/pups-copilots.jpg',
    description: 'Featured photo at the top of the For My Family page.',
  },
  {
    slot: 'winterHubsBanner',
    label: 'Winter Hubs Banner',
    pagePath: '/winter-hubs',
    defaultUrl: '/images/desert-corridor-sunset.jpg',
    description: 'Corridor banner image on the Winter Hubs & Map page.',
  },
];

export type PageImagesMap = Record<PageImageSlot, string>;

const STORAGE_KEY = 'wh_page_images_v1';

const DEFAULTS: PageImagesMap = {
  homeHero: '/images/hero-snow-to-sun.jpg',
  familyHero: '/images/pups-copilots.jpg',
  winterHubsBanner: '/images/desert-corridor-sunset.jpg',
};

function readStore(): PageImagesMap {
  if (typeof window === 'undefined') return { ...DEFAULTS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<PageImagesMap>;
    return {
      homeHero: parsed.homeHero || DEFAULTS.homeHero,
      familyHero: parsed.familyHero || DEFAULTS.familyHero,
      winterHubsBanner: parsed.winterHubsBanner || DEFAULTS.winterHubsBanner,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

let state: PageImagesMap = readStore();
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usePageImages(): PageImagesMap {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function setPageImage(slot: PageImageSlot, imageUrl: string): void {
  const next: PageImagesMap = {
    ...state,
    [slot]: imageUrl.trim() || DEFAULTS[slot],
  };
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  emit();
}

export function resetPageImage(slot: PageImageSlot): void {
  setPageImage(slot, DEFAULTS[slot]);
}
