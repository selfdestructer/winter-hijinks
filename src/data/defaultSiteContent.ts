import type { SiteContentPayload } from './types';
import { createDefaultCalculatorBridge } from '../utils/calculatorEngine';

export const DEFAULT_SITE_CONTENT: SiteContentPayload = {
  updatedAt: '2026-12-01T18:00:00.000Z',
  posts: [
    {
      id: 'post-fish-heads-surface-2026',
      slug: 'fish-heads-to-surface-for-some-air-and-a-little-sun',
      title: 'Fish Heads to Surface for Some Air & a Little Sun',
      subtitle:
        'From a brisk Atlantic jetty frame in Asbury Park to packing the 30-MPG rig in Bucks County with Rigatoni & Penne — why heading south on a lean floor beats shivering through another Northeast winter.',
      date: '2026-11-30',
      stopId: 'bucks-county-pa',
      locationLabel: 'Asbury Park, NJ → Bucks County, PA Launch',
      coverImage: '/images/asbury-park-winter-2025.jpg',
      body: `## Catching Cold Salt Air Before the Turn South

Standing out on the Asbury Park jetty in early 2025 winter wind, watching Atlantic swells slap cold stone while salt mist clung to my jacket, the whole equation clicked into focus. You don't need an overbuilt van build or high-burn gig apps to trade **28°F Pennsylvania sleet** for **67–72°F Southwest sun**.

> Keep the monthly survival floor lean, protect the car from courier wear-and-tear, and let five or six deliberate workdays buy twenty-four wide-open days of trails, film frames, and warm desert light.

### What Changes When Two Dogs Are Your Co-Pilots

Travelling with **Rigatoni & Penne** turns chaos into structure. Every stop is filtered through trail access, daytime temperature safety, and predictable routines:

- **Dedicated $150/mo pup reserve** covering kibble, treats, preventatives, and a desert paw-wax & vet cushion.
- **Zero passenger or food-delivery apps** — keeping our $150/mo personal auto policy clean while working verified local event shifts, on-foot store audits, and zero-mile remote blocks.
- **Pump Impulse Firewall ($4 cap/stop)** — brewing camp coffee in the morning saves over **$700 every 12 weeks** in gas-station leaks.

![Rigatoni and Penne resting on a warm wool camp blanket watching sunlit canyon mesas](/images/pups-copilots.jpg)

---

### The Live Launch Baseline

Here is the exact monthly floor we are rolling out on from Bucks County before crossing into cheap Southeast fuel and zero-wage-tax Texas:

[calc:survival]

### Early Roll Contact Strip

[gallery:roll-00,roll-02,roll-03]

Next dispatch comes once the 14-day pre-departure unlock sprint wraps and we point the hood down I-81 South.`,
      tags: ['Field Dispatch', 'Rigatoni & Penne', 'Launch Math', '35mm Notes'],
      status: 'published',
      showOnFamily: true,
    },
  ],
  tripLogs: [
    {
      id: 'log-bucks-prep-01',
      date: '2026-11-30',
      stopName: 'Bucks County, PA',
      stateCode: 'PA',
      transitMiles: 10,
      businessMiles: 16,
      hoursWorked: 6.5,
      grossEarned: 218,
      fuelCost: 3.11,
      pupSpend: 12,
      impulseSpend: 0,
      notes:
        'Bucks County PA prep sprint: 3 local retail audit unlocks + morning remote AI evaluation block + paw balm & glovebox vet folder check.',
    },
  ],
  snapshots: [
    {
      id: 'snap-launch-baseline-2026',
      label: 'Bucks Co. Launch Floor (Solo + Rigatoni & Penne)',
      createdAt: '2026-11-30T15:30:00.000Z',
      stopName: 'Bucks County, PA',
      calculatorId: 'survival',
      calculatorTitle: 'Core Survival & Pump Impulse Firewall',
      headlineLabel: 'Monthly Core Floor + Pups',
      headlineValue: '$727/mo',
      mpg: 30,
      gasPrice: 3.59,
      coreSurvival: 727,
      pupMonthly: 150,
      workdaysToBreakEven: 3.4,
      freedomMargin: 1073,
      netAfterPersonal: 819,
      dailyGross: 213,
      dailyNet: 211,
      twelveWkSaved: 720,
      pinnedToPublic: true,
    },
  ],
  galleryPhotos: [],
  calculatorBridge: createDefaultCalculatorBridge(),
};
