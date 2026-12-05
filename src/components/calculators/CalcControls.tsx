import React from 'react';

export const SliderField: React.FC<{
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
  tone?: 'ochre' | 'sage';
}> = ({ label, valueText, min, max, step, value, onChange, tone = 'ochre' }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between gap-2">
      <label className="text-xs font-semibold text-on-surface-variant truncate">
        {label}
      </label>
      <span className="font-label-sm text-label-sm text-on-surface tabular-nums bg-topo-parchment border border-ink-border/40 px-2 py-0.5 rounded shrink-0">
        {valueText}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className={`stitch-slider ${tone === 'sage' ? 'sage' : ''}`}
    />
  </div>
);

export const NumberInputField: React.FC<{
  label: string;
  value: number;
  onChange: (val: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}> = ({
  label,
  value,
  onChange,
  prefix,
  suffix,
  min = 0,
  max,
  step = 0.01,
  placeholder,
}) => (
  <label className="flex flex-col gap-1">
    <span className="text-xs font-semibold text-on-surface-variant truncate">
      {label}
    </span>
    <div className="flex items-center rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-primary">
      {prefix && (
        <span className="font-mono text-xs font-bold text-primary mr-1 select-none">
          {prefix}
        </span>
      )}
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        placeholder={placeholder}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value);
          if (Number.isNaN(parsed)) {
            onChange(min);
            return;
          }
          const clamped =
            max !== undefined ? Math.min(max, Math.max(min, parsed)) : Math.max(min, parsed);
          onChange(clamped);
        }}
        className="w-full min-w-0 bg-transparent font-mono text-sm font-extrabold text-on-surface tabular-nums focus:outline-none"
      />
      {suffix && (
        <span className="font-mono text-[11px] font-bold text-on-surface-variant ml-1 shrink-0 select-none">
          {suffix}
        </span>
      )}
    </div>
  </label>
);

export const LegendDot: React.FC<{ color: string; label: string; pct: number }> = ({
  color,
  label,
  pct,
}) => (
  <div className="flex items-center justify-between gap-1 bg-card-cream/70 rounded-lg px-2 py-1 border border-ink-border/25">
    <span className="inline-flex items-center gap-1.5 truncate">
      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${color}`} />
      <span className="truncate font-semibold text-on-surface">{label}</span>
    </span>
    <span className="font-mono font-bold tabular-nums">{pct}%</span>
  </div>
);
