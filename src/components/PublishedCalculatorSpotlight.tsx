import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CALCULATOR_META } from '../utils/calculatorEngine';

interface PublishedCalculatorSpotlightProps {
  compact?: boolean;
  showAdminLink?: boolean;
}

export const PublishedCalculatorSpotlight: React.FC<PublishedCalculatorSpotlightProps> = ({
  compact = false,
  showAdminLink = false,
}) => {
  const { publishedBridge } = useApp();
  const { summary, savedAt, activeCalculator } = publishedBridge;
  const meta = CALCULATOR_META[activeCalculator];

  const formattedSaved = (() => {
    try {
      return new Date(savedAt).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch {
      return savedAt;
    }
  })();

  return (
    <section
      className={`tactile-card rounded-2xl ${
        compact ? 'p-4' : 'p-5'
      } bg-card-cream space-y-3.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-ink-border/15">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary text-on-primary border border-ink-border font-label-sm text-[10px] uppercase shrink-0">
            <span className="material-symbols-outlined text-[13px]">
              {meta.icon}
            </span>
            <span>Latest Saved Calculator · {summary.shortLabel}</span>
          </span>
          <span className="font-mono text-[11px] text-on-surface-variant">
            Updated {formattedSaved}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {showAdminLink && (
            <Link
              to="/admin"
              className="text-xs font-bold text-on-surface-variant hover:text-primary inline-flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[14px]">tune</span>
              <span>Edit in Studio</span>
            </Link>
          )}
          <Link
            to={`/calculators?calc=${encodeURIComponent(activeCalculator)}`}
            className="text-xs font-extrabold text-primary hover:underline inline-flex items-center gap-1"
          >
            <span>Open {summary.shortLabel}</span>
            <span className="material-symbols-outlined text-[14px]">north_east</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="font-label-sm text-[10px] uppercase text-secondary">
            {summary.headlineLabel}
          </div>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              {summary.calculatorTitle}
            </h3>
            <span className="font-kpi-lg text-kpi-lg text-primary tabular-nums">
              {summary.headlineValue}
            </span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            {summary.subline}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
          {summary.kpis.map((kpi) => {
            const boxClass =
              kpi.tone === 'ink'
                ? 'bg-canyon-ink text-inverse-on-surface'
                : kpi.tone === 'secondary'
                ? 'bg-secondary-container/45 text-on-surface'
                : kpi.tone === 'primary'
                ? 'bg-primary-fixed/45 text-on-surface'
                : 'bg-surface-container-low text-on-surface';
            const labelClass =
              kpi.tone === 'ink'
                ? 'text-primary-fixed-dim'
                : 'text-on-surface-variant';
            const valClass =
              kpi.tone === 'secondary'
                ? 'text-secondary'
                : kpi.tone === 'primary'
                ? 'text-primary'
                : '';

            return (
              <div
                key={kpi.label}
                className={`rounded-xl border border-ink-border px-3 py-2 ${boxClass}`}
              >
                <div className={`font-label-sm text-[10px] uppercase ${labelClass}`}>
                  {kpi.label}
                </div>
                <div className={`font-kpi-md text-kpi-md tabular-nums ${valClass}`}>
                  {kpi.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
