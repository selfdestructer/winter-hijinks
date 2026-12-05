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

  // Keep visitor view synced to newly fetched remote admin bridge if visitor hasn't manually switched
  useEffect(() => {
    if (mode === 'visitor' && !visitorTouchedTab && !isValidCalc(requestedCalc)) {
      setActiveTab(publishedBridge.activeCalculator);
    }
  }, [mode, visitorTouchedTab, requestedCalc, publishedBridge.activeCalculator]);

  // Keep admin view synced to lastAdminCalculator
  useEffect(() => {
    if (mode === 'admin') {
      setActiveTab(lastAdminCalculator);
    }
  }, [mode, lastAdminCalculator]);

  // Honor ?calc= query param on visitor route
  useEffect(() => {
    if (mode === 'visitor' && isValidCalc(requestedCalc)) {
      setActiveTab(requestedCalc);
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

  const formattedPublishedAt = (() => {
    try {
      return new Date(publishedBridge.savedAt).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return publishedBridge.savedAt;
    }
  })();

  return (
    <div className="flex flex-col gap-6">
      {/* Mode-Specific Bridge Header */}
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
                  {hasUnsavedBridgeChanges ? 'UNSAVED CHANGES' : 'SAVED FOR VISITORS'}
                </span>
                <span className="font-mono text-[11px] text-on-surface-variant">
                  Front-facing spotlight:{' '}
                  <strong className="text-on-surface">
                    {publishedBridge.summary.shortLabel}
                  </strong>{' '}
                  ({publishedBridge.summary.headlineValue})
                </span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Active Tool: {activeLiveSummary.calculatorTitle} —{' '}
                <span className="text-primary tabular-nums">
                  {activeLiveSummary.headlineValue}
                </span>
              </h3>
              <p className="text-xs text-on-surface-variant">
                {activeLiveSummary.subline}. Saving locks this specific calculator &amp; its newest values as the front-facing visitor spotlight and exports to Google Sheets.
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
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                Synced Live Engine · {budget.mpg} MPG · ${budget.gasPrice.toFixed(2)}/gal · ${budget.insurance}/mo Ins
              </span>
              <h2 className="font-headline-lg-mobile sm:font-headline-lg text-headline-lg-mobile sm:text-headline-lg text-on-surface">
                Interactive Road-Trip Calculators (7 Tools)
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  resetCalculatorsToPublished();
                  setActiveTab(publishedBridge.activeCalculator);
                  emitStatus('Restored latest Admin saved & exported values!');
                }}
                className="tactile-pill px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container font-label-sm text-label-sm uppercase"
              >
                Load Admin Saved ({publishedBridge.summary.shortLabel})
              </button>
              <button
                type="button"
                onClick={resetBudget}
                className="tactile-pill px-3 py-1.5 rounded-lg bg-topo-parchment font-label-sm text-label-sm uppercase text-on-surface"
              >
                Reset Budget
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-topo-parchment border-2 border-ink-border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-[10px] uppercase">
                Most Recent Admin Save
              </span>
              <strong className="text-on-surface">
                {publishedBridge.summary.calculatorTitle}:{' '}
                <span className="text-primary tabular-nums">
                  {publishedBridge.summary.headlineValue}
                </span>
              </strong>
              <span className="text-on-surface-variant">
                ({publishedBridge.summary.subline})
              </span>
            </div>
            <span className="font-mono text-[11px] text-on-surface-variant">
              Saved {formattedPublishedAt}
            </span>
          </div>

          {localStatus && (
            <div className="rounded-xl bg-secondary-container/60 border border-secondary px-3.5 py-2 text-xs font-bold text-on-secondary-container">
              {localStatus}
            </div>
          )}
        </section>
      )}

      {/* 7-Calculator Pill Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 bg-topo-parchment p-1.5 rounded-xl border-2 border-ink-border shadow-tactile-sm">
        {CALCULATOR_ORDER.map((id) => {
          const meta = CALCULATOR_META[id];
          const active = activeTab === id;
          const isPublishedLatest = publishedBridge.activeCalculator === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelectTab(id)}
              title={meta.title}
              className={`relative py-2 px-2 rounded-lg font-label-sm text-[11px] uppercase flex items-center justify-center gap-1.5 transition-all ${
                active
                  ? 'bg-canyon-ink text-inverse-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-card-cream/60'
              }`}
            >
              <span className="material-symbols-outlined text-[15px] shrink-0">
                {meta.icon}
              </span>
              <span className="truncate">{meta.shortLabel}</span>
              {isPublishedLatest && (
                <span
                  title="Most recently saved by Admin"
                  className="w-2 h-2 rounded-full bg-secondary shrink-0"
                />
              )}
            </button>
          );
        })}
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
