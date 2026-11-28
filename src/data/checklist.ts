export interface ChecklistPhase {
  id: string;
  phase: string;
  badge: string;
  accent: 'primary' | 'secondary' | 'ink';
  items: { id: string; text: string; tag?: string }[];
}

export const FOUR_HORIZONS = [
  {
    step: '01',
    horizon: '4 to 6 Weeks Before Departure',
    title: 'The Onboarding Sprint',
    summary: 'Apply for every slow-vetting platform while you still have a stable Bucks County, PA address.',
    bullets: [
      'Complete DataAnnotation (1–4 wk review, 2.6% acceptance) and Outlier assessments.',
      'Pass UserTesting starter sample test (3–7 days) and set up dscout, Prolific & CloudResearch Connect.',
      'Activate non-driving staffing & inspection apps (JobStack, Instawork, Wonolo, Qwick, iVueit, WeGoLook).',
      'Work your first 3–10 jobs locally in PA: finish Instawork coach calls/quizzes to unlock Gold/Platinum early shift access and learn Field Agent/Observa photo standards.',
    ],
  },
  {
    step: '02',
    horizon: '2 to 3 Weeks Before Each Destination',
    title: 'Base & Anchor Lock',
    summary: 'Stay 7 to 28 days in each southern hub whenever practical instead of bouncing every 48 hours.',
    bullets: [
      'Longer hub stays unlock 34% weekly & 44% monthly WoodSpring extended-stay discounts (up to 60% on 60+ nights via Extended Stay America Extended Plus).',
      'Lock pup-friendly lodging first (TrustedHousesitters, BLM LTVA, RV park, or front-desk 28-night motel call).',
      'Update target ZIP / Home Address in Instawork, TaskRabbit & JobStack (call destination PeopleReady branch if profile edits lock) to claim anchor shifts 7–14 days ahead.',
    ],
  },
  {
    step: '03',
    horizon: '72 Hours Before Arrival',
    title: 'Corridor & Backhaul Sweep',
    summary: 'Turn highway relocation miles into paid stops without straying off-route.',
    bullets: [
      'Scan WeGoLook, ProxyPics, iVueit, BestMark & Market Force for properties sitting directly on your highway corridor.',
      'Browse destination Craigslist Gigs (Labor, Event, Talent/Crew) for cash setup or moving help — apply the 4-step scam vetting protocol.',
      'Verify dog-friendly rest areas, local emergency vet clinics, and daytime temperature forecasts along the upcoming leg.',
    ],
  },
  {
    step: '04',
    horizon: '8:00 PM Night Before Every Workday',
    title: 'The 15-Minute Route Lock',
    summary: 'Start every morning with zero hesitation and tiny mileage.',
    bullets: [
      'Confirm anchor shift clock-in geofence, attire rules, and shaded/safe plan for both pups.',
      'Claim 2–4 microtasks (Field Agent, Observa, Gigwalk, PrestoShopper, iVueit) strictly inside a 2-mile ribbon of your worksite and camp/lodging.',
      'Load all stops into SoloRoute (20 stops free) or MyWay (15 stops free) so your morning sequence flows cleanly.',
    ],
  },
];

export const LAUNCH_CHECKLIST_PHASES: ChecklistPhase[] = [
  {
    id: 'days-1-2',
    phase: 'Days 1–2 · Fast Deadlines & Applications',
    badge: 'URGENT',
    accent: 'primary',
    items: [
      { id: 'c1', text: 'Decide before Nov 30, 2026 on the $149 Starlink Mini promo kit (reg. $249; Roam $55/100GB, $80/300GB, $175 Unlimited) if camping in remote desert spots.', tag: 'DEADLINE' },
      { id: 'c2', text: 'Submit applications to slow-vetting non-courier platforms: DataAnnotation, Outlier, UserTesting, dscout, Instawork, Qwick (if 1+ yr hospitality), JobStack, Wonolo, iVueit & WeGoLook.' },
      { id: 'c3', text: 'Grab updated rabies/vaccine certificates, microchip records, and a 30-day flea/tick/heartworm supply for both pups from your Bucks County vet.', tag: 'PUPS' },
    ],
  },
  {
    id: 'days-3-5',
    phase: 'Days 3–5 · Insurance, Rig & First-Hub Lodging',
    badge: 'LOCKBOX',
    accent: 'secondary',
    items: [
      { id: 'c4', text: 'Confirm ~$150/mo personal auto policy (no $15–$30/mo rideshare rider needed without courier apps) and ask in writing how non-courier business-use driving is treated.' },
      { id: 'c5', text: 'Join TrustedHousesitters (Premium $259 beats Standard $169+$12/sit at 8+ sits, or 6+ sits w/ 30% off) and/or House Sitters America ($49/yr), or call TX/AZ RV parks & motels for 28-night rates.' },
      { id: 'c6', text: 'Inspect vehicle tires, battery cold-crank amps, oil change, 12V heated blanket, window mesh screens, collapsible water bowls, and emergency paw balm/tweezers.', tag: 'RIG + PUPS' },
    ],
  },
  {
    id: 'days-6-12',
    phase: 'Days 6–12 · Local Bucks County Unlock Sprint',
    badge: 'FIELD TEST',
    accent: 'ink',
    items: [
      { id: 'c7', text: 'Complete Instawork coach calls & skill quizzes, and work 2–3 local shifts in PA to build reliability tier rank before hitting the road.' },
      { id: 'c8', text: 'Finish a handful of local Field Agent, Observa, mystery shop, and approved inspection jobs so you master photo-approval rules cleanly.' },
      { id: 'c9', text: 'Pack your DIY camp coffee kit, 35mm camera/film rolls, and dry staple groceries to launch the Pump Impulse Firewall from Day 1.' },
    ],
  },
  {
    id: 'days-13-14',
    phase: 'Days 13–14 · Tech, Tax & Family Departure Brief',
    badge: 'LAUNCH',
    accent: 'primary',
    items: [
      { id: 'c10', text: 'Install Stride (free) or Hurdlr Premium ($8.34–$9.99/mo) for IRS mileage logging ($0.725 H1 / $0.76 H2 2026) and SoloRoute or MyWay for multi-stop routing.' },
      { id: 'c11', text: 'Disable all VPNs and Apple iCloud Private Relay on devices used for Prolific or UX studies to prevent automated IP flags.' },
      { id: 'c12', text: 'Share the "For My Family" brief, departure checkpoint schedule, and state-by-state earnings/mileage log before rolling south out of Bucks County!', tag: 'FAMILY' },
    ],
  },
];

export const STATE_TAX_RULES = {
  zeroTax: [
    { code: 'TX', name: 'Texas', gas: '$3.20/gal', note: '0% wage tax + RodeoHouston Jan 2027 + $500–$650 RV parks' },
    { code: 'FL', name: 'Florida', gas: '$3.22/gal', note: '0% wage tax + Warm Belt house-sits (Naples) & CoolWorks' },
    { code: 'TN', name: 'Tennessee', gas: '$3.10/gal', note: '0% wage tax — great mid-route layover state' },
    { code: 'NV', name: 'Nevada', gas: '$4.80/gal', note: '0% wage tax, watch higher West Coast fuel prices' },
  ],
  bufferStates: [
    { code: 'GA', name: 'Georgia', rule: '>$5,000 or 5% of wages', note: 'Ideal 3–7 day warm layover heading south ($3.25/gal gas)' },
    { code: 'IL', name: 'Illinois', rule: '>30 working days', note: 'Safe for brief multi-day transit work' },
    { code: 'LA', name: 'Louisiana', rule: '>30 working days', note: 'Gulf Coast transit corridor buffer' },
  ],
  oneDayTrigger: ['NY', 'PA', 'OH', 'MI', 'VA', 'NC', 'SC', 'CO', 'NM', 'AZ', 'CA'],
};
