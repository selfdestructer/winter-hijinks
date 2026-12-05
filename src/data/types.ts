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
  inGallery?: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  stopId?: string;
  locationLabel: string;
  coverImage: string;
  body: string;
  tags: string[];
  status: 'published' | 'draft';
  showOnFamily: boolean;
}

export interface TripLogEntry {
  id: string;
  date: string;
  stopName: string;
  stateCode: string;
  transitMiles: number;
  businessMiles: number;
  hoursWorked: number;
  grossEarned: number;
  fuelCost: number;
  pupSpend: number;
  impulseSpend: number;
  notes: string;
}

export type CalculatorId =
  | 'survival'
  | 'daily'
  | 'tax'
  | 'lodging'
  | 'corridor'
  | 'gigmix'
  | 'mileage';

export type TankLevel = 'Full' | '3/4' | '1/2' | '1/4' | 'Empty';
export type FuelPurpose = 'work' | 'mixed' | 'personal';

export interface FuelPurchaseEntry {
  id: string;
  date: string;
  location: string;
  stateCode: string;
  pricePerGal: number;
  gallonsAdded: number;
  tankBefore: TankLevel;
  tankAfter: TankLevel;
  milesAtHalfTank?: number;
  milesAtQuarterTank?: number;
  totalMilesDriven: number;
  purpose: FuelPurpose;
  workMiles: number;
  notes: string;
}

export interface MileageCalcState {
  tankCapacityGal: number;
  currentTankLevel: TankLevel;
  entries: FuelPurchaseEntry[];
}

export interface StateStopInput {
  id: string;
  stateCode: string;
  daysWorked: number;
  grossEarned: number;
}

export interface TaxCalcState {
  h1Miles: number;
  h2Miles: number;
  otherScheduleC: number;
  gross1099Annual: number;
  stateStops: StateStopInput[];
}

export type LodgingModeId =
  | 'car-camp'
  | 'blm-ltva'
  | 'house-sit'
  | 'rv-park'
  | 'motel-28'
  | 'coolworks';

export interface LodgingCalcState {
  expectedSits: number;
  use30Discount: boolean;
  stayDays: number;
  motelNightlyRate: number;
  motelDiscountPct: number;
  motelPetFee: number;
  rvMonthlyRate: number;
  selectedMode: LodgingModeId;
}

export interface CorridorCalcState {
  originStopId: string;
  destStopId: string;
  roundTrip: boolean;
  startingSavings: number;
  tripWeeks: number;
  detourPct: number;
  backhaulPerLeg: number;
  workdaysPerWeek: number;
}

export interface GigMixCalcState {
  anchorShiftsPerMo: number;
  anchorHoursPerShift: number;
  anchorHourlyRate: number;
  anchorMilesPerShift: number;
  remoteHoursPerMo: number;
  remoteHourlyRate: number;
  inspectionJobsPerMo: number;
  inspectionPayPerJob: number;
  inspectionHoursPerJob: number;
  inspectionMilesPerJob: number;
  skilledJobsPerMo: number;
  skilledHoursPerJob: number;
  skilledHourlyRate: number;
  skilledMilesPerJob: number;
  payoutFeePct: number;
}

export interface CalculatorKpi {
  label: string;
  value: string;
  note?: string;
  tone?: 'primary' | 'secondary' | 'ink' | 'neutral';
}

export interface PublishedCalculatorSummary {
  calculatorId: CalculatorId;
  calculatorTitle: string;
  shortLabel: string;
  headlineLabel: string;
  headlineValue: string;
  subline: string;
  kpis: CalculatorKpi[];
  inputsSnapshot: Record<string, string | number | boolean>;
  outputsSnapshot: Record<string, string | number>;
}

export interface PublishedCalculatorBridge {
  activeCalculator: CalculatorId;
  savedAt: string;
  label?: string;
  summary: PublishedCalculatorSummary;
  budget: BudgetState;
  includePupsInCore: boolean;
  dailyBlocks: DailyBlock[];
  taxCalc: TaxCalcState;
  lodgingCalc: LodgingCalcState;
  corridorCalc: CorridorCalcState;
  gigMixCalc: GigMixCalcState;
  mileageCalc: MileageCalcState;
}

export interface CalculatorSnapshot {
  id: string;
  label: string;
  createdAt: string;
  stopName: string;
  calculatorId?: CalculatorId;
  calculatorTitle?: string;
  headlineLabel?: string;
  headlineValue?: string;
  mpg: number;
  gasPrice: number;
  coreSurvival: number;
  pupMonthly: number;
  workdaysToBreakEven: number;
  freedomMargin: number;
  netAfterPersonal: number;
  dailyGross: number;
  dailyNet: number;
  twelveWkSaved: number;
  pinnedToPublic: boolean;
}

export interface SiteContentPayload {
  updatedAt: string;
  posts: BlogPost[];
  tripLogs: TripLogEntry[];
  snapshots: CalculatorSnapshot[];
  galleryPhotos: PhotoJournalEntry[];
  calculatorBridge?: PublishedCalculatorBridge;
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
