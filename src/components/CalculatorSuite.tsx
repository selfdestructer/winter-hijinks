import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { CalculatorId } from '../data/types';
import {
  buildPublishedCalculatorSummary,
  CALCULATOR_META,
  CALCULATOR_ORDER,
} from '../utils/calculatorEngine';
import { copyToClipboardSafe } from '../utils/imageCompressor';
import {
  buildCalculatorBridgeRows,
  dispatchToSheetsWebhook,
} from '../utils/sheetsExport';
import { CorridorRunwayCalc } from './calculators/CorridorRunwayCalc';
import { DailyStackCalc } from './calculators/DailyStackCalc';
import { GigMixCalc } from './calculators/GigMixCalc';
import { LodgingCalc } from './calculators/LodgingCalc';
import { MileageTankCalc } from './calculators/MileageTankCalc';
import { SurvivalFirewallCalc } from './calculators/SurvivalFirewallCalc';
import { TaxStatesCalc } from './calculators/TaxStatesCalc';

interface CalculatorSuiteProps {
  mode: 'visitor' | 'admin';
  webhookUrl?: string;
  onWebhookUrlChange?: (url: string) => void;
  onNotify?: (msg: string) => void;
  onGoToPublishTab?: () => void;
}

const CORE_VISITOR_CALCS: CalculatorId[] = [
  'survival',
  'daily',
  'corridor',
  'lodging',
];
const EXTRA_VISITOR_CALCS: CalculatorId[] = ['tax', 'gigmix', 'mileage'];

const VISITOR_LABELS: Record<CalculatorId, string> = {
  survival: 'Monthly Budget',
  daily: 'Workday',
  corridor: 'Route & Runway',
  lodging: 'Where to Sleep',
  tax: 'Taxes & States',
  gigmix: 'Monthly Gig Mix',
  mileage: 'Gas & Tank Log',
};

export const CalculatorSuite: React.FC<CalculatorSuiteProps> = ({
  mode,
  webhookUrl: externalWebhookUrl,
  onWebhookUrlChange,
  onNotify,
  onGoToPublishTab,
}) => {
  const {
    budget,
    includePupsInCore,
    dailyBlocks,
    taxCalc,
    lodgingCalc,
    corridorCalc,
    gigMixCalc,
    mileageCalc,
    activeStop,
    resetBudget,
    lastAdminCalculator,
    setLastAdminCalculator,
    publishedBridge,
    hasUnsavedBridgeChanges,
    saveAndPublishCalculatorBridge,
    resetCalculatorsToPublished,
    tripLogs,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const [visitorTouchedTab, setVisitorTouchedTab] = useState(false);

  const requestedCalc = searchParams.get('calc') as CalculatorId | null;
  const isValidCalc = (id: string | null): id is CalculatorId =>
    Boolean(id && CALCULATOR_ORDER.includes(id as CalculatorId));

  const [activeTab, setActiveTab] = useState<CalculatorId>(() => {
    if (mode === 'admin') return lastAdminCalculator;
    if (isValidCalc(requestedCalc)) return requestedCalc;
    return publishedBridge.activeCalculator;
  });

  const [showMoreTools, setShowMoreTools] = useState<boolean>(() =>
    EXTRA_VISITOR_CALCS.includes(activeTab)
  );

  useEffect(() => {
    if (mode === 'visitor' && !visitorTouchedTab && !isValidCalc(requestedCalc)) {
      setActiveTab(publishedBridge.activeCalculator);
    }
  }, [mode, visitorTouchedTab, requestedCalc, publishedBridge.activeCalculator]);

  useEffect(() => {
    if (mode === 'admin') {
      setActiveTab(lastAdminCalculator);
    }
  }, [mode, lastAdminCalculator]);

  useEffect(() => {
    if (mode === 'visitor' && isValidCalc(requestedCalc)) {
      setActiveTab(requestedCalc);
      if (EXTRA_VISITOR_CALCS.includes(requestedCalc)) {
        setShowMoreTools(true);
      }
    }
  }, [mode, requestedCalc]);

  const [localWebhookUrl, setLocalWebhookUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('wh_sheets_webhook_v1') ?? '';
    } catch {
      return '';
    }
  });
  const effectiveWebhookUrl =
    externalWebhookUrl !== undefined ? externalWebhookUrl : localWebhookUrl;

  const setEffectiveWebhookUrl = (val: string) => {
    if (onWebhookUrlChange) {
      onWebhookUrlChange(val);
    } else {
      setLocalWebhookUrl(val);
      try {
        localStorage.setItem('wh_sheets_webhook_v1', val);
      } catch {}
    }
  };

  const [bridgeLabel, setBridgeLabel] = useState('');
  const [exportBusy, setExportBusy] = useState(false);
  const [localStatus, setLocalStatus] = useState<string | null>(null);

  const emitStatus = (msg: string) => {
    if (onNotify) onNotify(msg);
    setLocalStatus(msg);
    window.setTimeout(() => setLocalStatus((p) => (p === msg ? null : p)), 3800);
  };

  const handleSelectTab = (id: CalculatorId) => {
    setActiveTab(id);
    if (mode === 'admin') {
      setLastAdminCalculator(id);
    } else {
      setVisitorTouchedTab(true);
      setSearchParams({ calc: id });
    }
  };

  const activeLiveSummary = buildPublishedCalculatorSummary({
    activeCalculator: activeTab,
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

  const handleAdminSaveOnly = () => {
    const { bridge } = saveAndPublishCalculatorBridge(activeTab, {
      label: bridgeLabel || undefined,
      pinSnapshot: true,
    });
    setBridgeLabel('');
    emitStatus(
      `Saved "${bridge.summary.shortLabel}" (${bridge.summary.headlineValue}) for site visitors & pinned snapshot!`
    );
  };

  const handleAdminSaveAndExportSheets = async () => {
    const { bridge, snapshot } = saveAndPublishCalculatorBridge(activeTab, {
      label: bridgeLabel || undefined,
      pinSnapshot: true,
    });
    setBridgeLabel('');

    const url = effectiveWebhookUrl.trim();
    if (!url) {
      await copyToClipboardSafe(buildCalculatorBridgeRows(bridge, '\t'));
      emitStatus(
        `Saved "${bridge.summary.shortLabel}" for visitors & copied TSV for Google Sheets! (Add Apps Script URL for 1-click auto-sync.)`
      );
      return;
    }

    try {
      localStorage.setItem('wh_sheets_webhook_v1', url);
    } catch {}

    setExportBusy(true);
    try {
      await dispatchToSheetsWebhook({
        url,
        bridge,
        snapshot,
        latestLog: tripLogs[0] ?? null,
      });
      emitStatus(
        `Saved "${bridge.summary.shortLabel}" (${bridge.summary.headlineValue}) for visitors & exported to Google Sheets!`
      );
    } catch {
      emitStatus(
        `Saved "${bridge.summary.shortLabel}" for visitors, but Google Sheets webhook failed (check URL).`
      );
    } finally {
      setExportBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Mode-Specific Header */}
      {mode === 'admin' ? (
        <section className="tactile-card rounded-2xl p-4 sm:p-5 bg-card-cream space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-canyon-ink text-inverse-on-surface font-label-sm text-[10px] uppercase">
                  <span className="material-symbols-outlined text-[13px] text-primary-fixed-dim">
                    hub
                  </span>
                  Admin Calculator Bridge
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase ${
                    hasUnsavedBridgeChanges
                      ? 'bg-primary-fixed text-on-primary-fixed border border-primary'
                      : 'bg-secondary-container text-on-secondary-container border border-secondary'
                  }`}
                >
                  {hasUnsavedBridgeChanges ? 'Unsaved changes' : 'Synced'}
                </span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Active Tool: {activeLiveSummary.calculatorTitle} —{' '}
                <span className="text-primary tabular-nums">
                  {activeLiveSummary.headlineValue}
                </span>
              </h3>
              <p className="text-xs text-on-surface-variant">
                {activeLiveSummary.subline}. Saving locks this calculator &amp; its newest values as the visitor default.
              </p>
            </div>

            {onGoToPublishTab && (
              <button
                type="button"
                onClick={onGoToPublishTab}
                className="tactile-pill px-3 py-1.5 rounded-xl bg-topo-parchment text-xs font-extrabold inline-flex items-center gap-1 shrink-0"
              >
                <span className="material-symbols-outlined text-[15px] text-primary">
                  cloud_upload
                </span>
                <span>GitHub Live Publish</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center">
            <input
              type="text"
              value={bridgeLabel}
              onChange={(e) => setBridgeLabel(e.target.value)}
              placeholder={`Optional label (e.g. "${activeStop.name} ${activeLiveSummary.shortLabel}")`}
              className="lg:col-span-4 rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-2 text-xs font-semibold"
            />
            <input
              type="url"
              value={effectiveWebhookUrl}
              onChange={(e) => setEffectiveWebhookUrl(e.target.value)}
              placeholder="Google Apps Script Web App URL (optional for 1-click Sheets push)"
              className="lg:col-span-4 rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-2 text-xs font-mono"
            />
            <div className="lg:col-span-4 flex flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={handleAdminSaveOnly}
                className="tactile-pill px-3 py-2 rounded-xl bg-topo-parchment text-on-surface font-label-sm text-[11px] uppercase"
              >
                Save for Visitors
              </button>
              <button
                type="button"
                disabled={exportBusy}
                onClick={handleAdminSaveAndExportSheets}
                className="tactile-pill px-3.5 py-2 rounded-xl bg-secondary text-on-secondary font-label-sm text-[11px] uppercase inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[15px]">send</span>
                <span>{exportBusy ? 'Exporting…' : 'Save & Export to Sheets'}</span>
              </button>
            </div>
          </div>

          {localStatus && (
            <div className="rounded-xl bg-secondary-container/60 border border-secondary px-3.5 py-2 text-xs font-bold text-on-secondary-container">
              {localStatus}
            </div>
          )}
        </section>
      ) : (
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-on-surface leading-tight">
              Trip Math
            </h2>
            <p className="text-sm text-on-surface-variant mt-0.5">
              Tap any number to type it directly, or drag a slider — everything updates live.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                resetCalculatorsToPublished();
                setActiveTab(publishedBridge.activeCalculator);
                emitStatus('Loaded Nick’s latest saved numbers.');
              }}
              className="tactile-pill px-3 py-1.5 rounded-xl bg-secondary-container text-on-secondary-container text-xs font-extrabold"
            >
              Load Nick’s Plan
            </button>
            <button
              type="button"
              onClick={() => {
                resetBudget();
                emitStatus('Reset budget back to defaults.');
              }}
              className="tactile-pill px-3 py-1.5 rounded-xl bg-topo-parchment text-on-surface text-xs font-extrabold"
            >
              Reset
            </button>
          </div>
        </section>
      )}

      {mode === 'visitor' && localStatus && (
        <div className="rounded-xl bg-secondary-container/60 border border-secondary px-3.5 py-2 text-xs font-bold text-on-secondary-container">
          {localStatus}
        </div>
      )}

      {/* Focused Tool Switcher: 4 Core Tools for Visitors (+ More toggle), All 7 for Admin */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <nav
            aria-label="Calculator Tools"
            className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar bg-topo-parchment p-1.5 rounded-2xl border-2 border-ink-border shadow-tactile-sm"
          >
            {(mode === 'admin' ? CALCULATOR_ORDER : CORE_VISITOR_CALCS).map((id) => {
              const meta = CALCULATOR_META[id];
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectTab(id)}
                  title={meta.title}
                  className={`relative py-2 px-3.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap flex items-center justify-center gap-1.5 transition-all shrink-0 sm:flex-1 ${
                    active
                      ? 'bg-canyon-ink text-inverse-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-card-cream/70'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px] shrink-0">
                    {meta.icon}
                  </span>
                  <span>{VISITOR_LABELS[id]}</span>
                </button>
              );
            })}
          </nav>

          {mode === 'visitor' && (
            <button
              type="button"
              onClick={() => setShowMoreTools((v) => !v)}
              className={`tactile-pill px-3 py-2.5 rounded-2xl text-xs font-extrabold inline-flex items-center gap-1 shrink-0 ${
                showMoreTools || EXTRA_VISITOR_CALCS.includes(activeTab)
                  ? 'bg-primary-fixed text-on-primary-fixed'
                  : 'bg-card-cream text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span>More</span>
              <span className="material-symbols-outlined text-[16px]">
                {showMoreTools ? 'expand_less' : 'expand_more'}
              </span>
            </button>
          )}
        </div>

        {mode === 'visitor' && showMoreTools && (
          <div className="flex flex-wrap items-center gap-2 px-1">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Extra tools:
            </span>
            {EXTRA_VISITOR_CALCS.map((id) => {
              const meta = CALCULATOR_META[id];
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectTab(id)}
                  className={`px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors ${
                    active
                      ? 'bg-canyon-ink text-inverse-on-surface border-ink-border'
                      : 'bg-card-cream text-on-surface border-ink-border/35 hover:border-ink-border'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">
                    {meta.icon}
                  </span>
                  <span>{VISITOR_LABELS[id]}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Calculator Panel */}
      {activeTab === 'survival' && <SurvivalFirewallCalc />}
      {activeTab === 'daily' && <DailyStackCalc />}
      {activeTab === 'tax' && <TaxStatesCalc />}
      {activeTab === 'lodging' && <LodgingCalc />}
      {activeTab === 'corridor' && <CorridorRunwayCalc />}
      {activeTab === 'gigmix' && <GigMixCalc />}
      {activeTab === 'mileage' && <MileageTankCalc />}
    </div>
  );
};
