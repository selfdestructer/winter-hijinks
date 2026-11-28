export type TaxTier = '0% Wage Tax' | 'Buffer State' | '1-Day Trigger';

export interface CorridorStop {
  id: string;
  order: number;
  name: string;
  state: string;
  stateCode: string;
  role: 'Departure' | 'Transit Stop' | 'Primary Winter Hub' | 'Desert Basecamp' | 'Warm Belt Option' | 'High-Fuel Caution';
  lat: number;
  lng: number;
  milesFromStart: number;
  winterTempF: number;
  weatherLabel: string;
  weatherIcon: string;
  snowIntensity: number; // 0 (warm desert sun) to 1 (heavy PA snow squall)
  gasPriceNov2026: number;
  taxTier: TaxTier;
  taxRuleDetail: string;
  lodgingSummary: string;
  rvMonthlyMedian?: number;
  motelMonthlyRange?: string;
  shiftDemandScore: number; // 1-10
  pupRating: number; // 1-10
  pupNotes: string;
  photoPromptNote: string;
  events: string[];
  recommendedStay: string;
  familyCheckpointNote: string;
}

export interface DailyBlock {
  id: string;
  code: string;
  timeRange: string;
  period: string;
  title: string;
  subtitle: string;
  tier: 'high-yield' | 'steady';
  icon: string;
  hours: number;
  gross: number;
  miles: number;
  logged: boolean;
}

export interface PlatformEntry {
  id: string;
  name: string;
  category:
    | 'Anchor Shift'
    | 'Direct Local'
    | 'Skilled Local'
    | 'Field Inspection'
    | 'Retail Audits'
    | 'Mystery & Compliance'
    | 'Zero-Mile Remote';
  workType: string;
  typicalPay: string;
  payoutSpeed: string;
  friction: 'Very Low' | 'Low' | 'Low–Med' | 'Medium';
  mvrStatus: 'Zero MVR' | 'Non-Driving / Varies' | 'Inspection Screen';
  notes: string;
  pupFriendlyNote: string;
}

export interface PhotoJournalEntry {
  id: string;
  frameNumber: string;
  title: string;
  location: string;
  coords: string;
  dateTag: string;
  imageUrl: string;
  caption: string;
  relicStyle: 'horizon' | 'canyon' | 'camp' | 'pawtrail';
  accentColor: string;
  isUserUpload?: boolean;
}

export interface BudgetState {
  income: number;
  mpg: number;
  gasPrice: number;
  transitMiles: number;
  localMiles: number;
  insurance: number;
  maintReserve: number;
  lodging: number;
  food: number;
  phoneData: number;
  laundry: number;
  // Two-Pups Dedicated Budget
  pupFoodTreats: number;
  pupVetReserve: number;
  pupGearCare: number;
  // Pump Impulse Firewall
  fuelStopsPerWeek: number;
  unplannedSpendPerStop: number;
  firewallCapPerStop: number;
  sightseeingFun: number;
  souvenirs: number;
}

export interface CrewProfile {
  pupOneName: string;
  pupTwoName: string;
  rigName: string;
  departureTown: string;
  targetDepartureNote: string;
}
