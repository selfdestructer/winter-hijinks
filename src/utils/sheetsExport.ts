import type {
  CalculatorSnapshot,
  FuelPurchaseEntry,
  PublishedCalculatorBridge,
  TripLogEntry,
} from '../data/types';
import { IRS_MILEAGE_RATE_2026_H2 } from './calculatorEngine';

export const APPS_SCRIPT_SNIPPET = `function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var data = JSON.parse(e.postData.contents);
  if (data.calculatorBridge) {
    var b = data.calculatorBridge;
    var bs = ss.getSheetByName('CalculatorBridge') || ss.insertSheet('CalculatorBridge');
    if (bs.getLastRow() === 0) bs.appendRow(['SavedAt','CalculatorId','CalculatorTitle','HeadlineLabel','HeadlineValue','Subline','InputsJSON','OutputsJSON']);
    bs.appendRow([b.savedAt, b.activeCalculator, b.summary.calculatorTitle, b.summary.headlineLabel, b.summary.headlineValue, b.summary.subline, JSON.stringify(b.summary.inputsSnapshot), JSON.stringify(b.summary.outputsSnapshot)]);
  }
  var snap = ss.getSheetByName('Snapshots') || ss.insertSheet('Snapshots');
  if (snap.getLastRow() === 0) snap.appendRow(['Timestamp','CalcId','Label','Stop','MPG','Gas','Core+Pups','BreakEvenDays','DailyNet','MonthlyNet','12WkSaved']);
  if (data.snapshot) snap.appendRow([new Date(), data.snapshot.calculatorId || 'survival', data.snapshot.label, data.snapshot.stopName, data.snapshot.mpg, data.snapshot.gasPrice, data.snapshot.coreSurvival, data.snapshot.workdaysToBreakEven, data.snapshot.dailyNet, data.snapshot.netAfterPersonal, data.snapshot.twelveWkSaved]);
  var log = ss.getSheetByName('TripLedger') || ss.insertSheet('TripLedger');
  if (log.getLastRow() === 0) log.appendRow(['Date','Stop','State','TransitMi','BizMi','Hours','Gross','Fuel','PupSpend','Impulse','NetCash','IRS_076_WriteOff','Notes']);
  if (data.latestLog) log.appendRow([data.latestLog.date, data.latestLog.stopName, data.latestLog.stateCode, data.latestLog.transitMiles, data.latestLog.businessMiles, data.latestLog.hoursWorked, data.latestLog.grossEarned, data.latestLog.fuelCost, data.latestLog.pupSpend, data.latestLog.impulseSpend, data.latestLog.netCash, data.latestLog.irsWriteOff, data.latestLog.notes]);
  if (data.latestFuelEntry) {
    var f = data.latestFuelEntry;
    var ms = ss.getSheetByName('MileageLog') || ss.insertSheet('MileageLog');
    if (ms.getLastRow() === 0) ms.appendRow(['Date','Location','State','PricePerGal','Gallons','TotalCost','HalfTankMi','QuarterTankMi','TotalMi','Purpose','WorkMi','PersonalMi','MPG','Notes']);
    ms.appendRow([f.date, f.location, f.stateCode, f.pricePerGal, f.gallonsAdded, f.totalCost, f.milesAtHalfTank || '', f.milesAtQuarterTank || '', f.totalMilesDriven, f.purpose, f.workMiles, f.personalMiles, f.measuredMpg, f.notes]);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}`;

export function escapeCsvCell(val: string | number | boolean): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatCellForSep(sep: '\t' | ',') {
  return sep === ','
    ? escapeCsvCell
    : (v: string | number | boolean) => String(v ?? '').replace(/\t|\n|\r/g, ' ');
}

export function buildCalculatorBridgeRows(
  bridge: PublishedCalculatorBridge,
  sep: '\t' | ','
): string {
  const formatCell = formatCellForSep(sep);
  const headers = [
    'SavedAt',
    'CalculatorId',
    'CalculatorTitle',
    'HeadlineLabel',
    'HeadlineValue',
    'Subline',
    'KPI_1',
    'KPI_2',
    'KPI_3',
    'KPI_4',
    'InputsJSON',
    'OutputsJSON',
  ];
  const kpiStrings = [0, 1, 2, 3].map((i) => {
    const k = bridge.summary.kpis[i];
    return k ? `${k.label}: ${k.value}` : '';
  });
  const row = [
    bridge.savedAt,
    bridge.activeCalculator,
    bridge.summary.calculatorTitle,
    bridge.summary.headlineLabel,
    bridge.summary.headlineValue,
    bridge.summary.subline,
    ...kpiStrings,
    JSON.stringify(bridge.summary.inputsSnapshot),
    JSON.stringify(bridge.summary.outputsSnapshot),
  ]
    .map(formatCell)
    .join(sep);

  return [headers.join(sep), row].join('\n');
}

export function buildMileageLogRows(
  entries: FuelPurchaseEntry[],
  sep: '\t' | ','
): string {
  const formatCell = formatCellForSep(sep);
  const headers = [
    'Date',
    'Location',
    'State',
    'PricePerGal',
    'GallonsAdded',
    'TotalCost',
    'TankBefore',
    'TankAfter',
    'MilesAtHalfTank',
    'MilesAtQuarterTank',
    'TotalMilesDriven',
    'Purpose',
    'WorkMiles',
    'PersonalMiles',
    'MeasuredMPG',
    'IRS_H2_WriteOff',
    'Notes',
  ];
  const rows = entries.map((e) => {
    const cost = (e.pricePerGal * e.gallonsAdded).toFixed(2);
    const work =
      e.purpose === 'work'
        ? e.totalMilesDriven
        : e.purpose === 'personal'
        ? 0
        : Math.min(e.totalMilesDriven, Math.max(0, e.workMiles));
    const personal = Math.max(0, e.totalMilesDriven - work);
    const mpg =
      e.gallonsAdded > 0 && e.totalMilesDriven > 0
        ? (e.totalMilesDriven / e.gallonsAdded).toFixed(2)
        : '0.00';
    const irs = (work * IRS_MILEAGE_RATE_2026_H2).toFixed(2);
    return [
      e.date,
      e.location,
      e.stateCode,
      e.pricePerGal.toFixed(2),
      e.gallonsAdded.toFixed(2),
      cost,
      e.tankBefore,
      e.tankAfter,
      e.milesAtHalfTank ?? '',
      e.milesAtQuarterTank ?? '',
      e.totalMilesDriven,
      e.purpose,
      work,
      personal,
      mpg,
      irs,
      e.notes,
    ]
      .map(formatCell)
      .join(sep);
  });
  return [headers.join(sep), ...rows].join('\n');
}

export async function dispatchToSheetsWebhook(params: {
  url: string;
  bridge: PublishedCalculatorBridge;
  snapshot: CalculatorSnapshot;
  latestLog?: TripLogEntry | null;
}): Promise<void> {
  const { url, bridge, snapshot, latestLog } = params;
  const latestFuel = bridge.mileageCalc?.entries?.[0];
  const latestFuelFormatted = latestFuel
    ? (() => {
        const work =
          latestFuel.purpose === 'work'
            ? latestFuel.totalMilesDriven
            : latestFuel.purpose === 'personal'
            ? 0
            : Math.min(latestFuel.totalMilesDriven, Math.max(0, latestFuel.workMiles));
        return {
          ...latestFuel,
          totalCost: Number((latestFuel.pricePerGal * latestFuel.gallonsAdded).toFixed(2)),
          workMiles: work,
          personalMiles: Math.max(0, latestFuel.totalMilesDriven - work),
          measuredMpg:
            latestFuel.gallonsAdded > 0
              ? Number((latestFuel.totalMilesDriven / latestFuel.gallonsAdded).toFixed(2))
              : 0,
        };
      })()
    : null;

  const payload = {
    sentAt: new Date().toISOString(),
    activeCalculator: bridge.activeCalculator,
    calculatorBridge: {
      activeCalculator: bridge.activeCalculator,
      savedAt: bridge.savedAt,
      summary: bridge.summary,
    },
    snapshot,
    latestLog: latestLog
      ? {
          ...latestLog,
          netCash: Number(
            (
              latestLog.grossEarned -
              latestLog.fuelCost -
              latestLog.pupSpend -
              latestLog.impulseSpend
            ).toFixed(2)
          ),
          irsWriteOff: Number(
            (latestLog.businessMiles * IRS_MILEAGE_RATE_2026_H2).toFixed(2)
          ),
        }
      : null,
    latestFuelEntry: latestFuelFormatted,
  };

  await fetch(url, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
}
