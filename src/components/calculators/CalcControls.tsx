import React, { useEffect, useMemo, useRef, useState } from 'react';

function extractAffixes(valueText: string): { prefix: string; suffix: string } {
  const trimmed = valueText.trim();
  const match = trimmed.match(/^([^0-9.-]*)(-?[0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
  if (!match) return { prefix: '', suffix: '' };
  return {
    prefix: match[1].trim(),
    suffix: match[3].trim(),
  };
}

function formatCleanNumber(val: number, step: number): string {
  if (!Number.isFinite(val)) return '0';
  if (step < 1) {
    const decimals = Math.min(3, (String(step).split('.')[1] ?? '').length);
    return Number(val.toFixed(decimals)).toString();
  }
  return String(Math.round(val * 100) / 100);
}

export const SliderField: React.FC<{
  label: string;
  hint?: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
  tone?: 'ochre' | 'sage';
  prefix?: string;
  suffix?: string;
}> = ({
  label,
  hint,
  valueText,
  min,
  max,
  step,
  value,
  onChange,
  tone = 'ochre',
  prefix: explicitPrefix,
  suffix: explicitSuffix,
}) => {
  const inferred = useMemo(() => extractAffixes(valueText), [valueText]);
  const prefix = explicitPrefix ?? inferred.prefix;
  const suffix = explicitSuffix ?? inferred.suffix;

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => formatCleanNumber(value, step));
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!editing) {
      setDraft(formatCleanNumber(value, step));
    }
  }, [value, step, editing]);

  const safeSpan = Math.max(0.0001, max - min);
  const clampedForSlider = Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
  const pct = Math.min(100, Math.max(0, ((clampedForSlider - min) / safeSpan) * 100));
  const fillColor = tone === 'sage' ? '#3a684d' : '#9d3e07';

  const commitDraft = (raw: string) => {
    const cleaned = raw.replace(/,/g, '').trim();
    if (cleaned === '' || cleaned === '-' || cleaned === '.') {
      onChange(min);
      setDraft(formatCleanNumber(min, step));
      return;
    }
    const parsed = parseFloat(cleaned);
    if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
      const next = Math.max(min, parsed);
      onChange(next);
      setDraft(formatCleanNumber(next, step));
    } else {
      setDraft(formatCleanNumber(value, step));
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <label className="text-sm font-bold text-on-surface block leading-snug">
            {label}
          </label>
          {hint && (
            <span className="text-xs text-on-surface-variant block mt-0.5 leading-snug">
              {hint}
            </span>
          )}
        </div>

        {/* Directly Typeable Value Pill (tap to type exact number, or drag slider below) */}
        <div
          onClick={() => inputRef.current?.focus()}
          title="Tap to type an exact number"
          className={`inline-flex items-center gap-0.5 rounded-xl border-2 px-2.5 py-1 shrink-0 transition-all cursor-text ${
            editing
              ? 'bg-card-cream border-primary ring-2 ring-primary/25 shadow-[2px_2px_0px_#9d3e07]'
              : 'bg-topo-parchment border-ink-border shadow-[1.5px_1.5px_0px_#1c1917] hover:bg-card-cream'
          }`}
        >
          {prefix && (
            <span className="font-mono text-xs font-extrabold text-primary select-none">
              {prefix}
            </span>
          )}
          <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            aria-label={label}
            value={editing ? draft : formatCleanNumber(value, step)}
            onFocus={(e) => {
              setEditing(true);
              setDraft(value === 0 ? '' : formatCleanNumber(value, step));
              const el = e.currentTarget;
              window.requestAnimationFrame(() => el.select());
            }}
            onBlur={() => {
              setEditing(false);
              commitDraft(draft);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              } else if (e.key === 'Escape') {
                setDraft(formatCleanNumber(value, step));
                setEditing(false);
                e.currentTarget.blur();
              }
            }}
            onChange={(e) => {
              const raw = e.target.value;
              if (!/^[0-9.,]*$/.test(raw)) return;
              setDraft(raw);
              const cleaned = raw.replace(/,/g, '').trim();
              if (cleaned === '' || cleaned === '.') return;
              const parsed = parseFloat(cleaned);
              if (!Number.isNaN(parsed) && Number.isFinite(parsed) && parsed >= min) {
                onChange(parsed);
              }
            }}
            style={{ width: `${Math.max(3, (editing ? draft : formatCleanNumber(value, step)).length + 1)}ch` }}
            className="min-w-[3.2ch] max-w-[9ch] bg-transparent font-mono text-sm font-extrabold text-on-surface tabular-nums text-right focus:outline-none"
          />
          {suffix && (
            <span className="font-mono text-[11px] font-bold text-on-surface-variant select-none ml-0.5">
              {suffix}
            </span>
          )}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={clampedForSlider}
        onChange={(e) => {
          setEditing(false);
          onChange(Number(e.target.value));
        }}
        style={{
          background: `linear-gradient(to right, ${fillColor} 0%, ${fillColor} ${pct}%, #dfd5c3 ${pct}%, #dfd5c3 100%)`,
        }}
        className={`stitch-slider ${tone === 'sage' ? 'sage' : ''}`}
      />
    </div>
  );
};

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
}) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string>(() =>
    Number.isFinite(value) ? formatCleanNumber(value, step) : '0'
  );

  useEffect(() => {
    if (!focused) {
      setDraft(Number.isFinite(value) ? formatCleanNumber(value, step) : '0');
    }
  }, [value, step, focused]);

  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-bold text-on-surface leading-snug">
        {label}
      </span>
      <div className="flex items-center rounded-xl border-2 border-ink-border bg-surface-container-low px-3 py-2 focus-within:ring-2 focus-within:ring-primary focus-within:border-primary focus-within:bg-card-cream transition-colors">
        {prefix && (
          <span className="font-mono text-sm font-extrabold text-primary mr-1.5 select-none">
            {prefix}
          </span>
        )}
        <input
          type="text"
          inputMode="decimal"
          value={focused ? draft : Number.isFinite(value) ? formatCleanNumber(value, step) : '0'}
          placeholder={placeholder ?? '0'}
          onFocus={(e) => {
            setFocused(true);
            setDraft(value === 0 ? '' : formatCleanNumber(value, step));
            const el = e.currentTarget;
            window.requestAnimationFrame(() => el.select());
          }}
          onBlur={() => {
            setFocused(false);
            const cleaned = draft.replace(/,/g, '').trim();
            if (cleaned === '' || cleaned === '.') {
              onChange(min);
              setDraft(formatCleanNumber(min, step));
              return;
            }
            const parsed = parseFloat(cleaned);
            if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
              setDraft(formatCleanNumber(value, step));
              return;
            }
            const clamped =
              max !== undefined
                ? Math.min(max, Math.max(min, parsed))
                : Math.max(min, parsed);
            onChange(clamped);
            setDraft(formatCleanNumber(clamped, step));
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
          onChange={(e) => {
            const raw = e.target.value;
            if (!/^[0-9.,]*$/.test(raw)) return;
            setDraft(raw);
            const cleaned = raw.replace(/,/g, '').trim();
            if (cleaned === '' || cleaned === '.') return;
            const parsed = parseFloat(cleaned);
            if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
              const clamped =
                max !== undefined
                  ? Math.min(max, Math.max(min, parsed))
                  : Math.max(min, parsed);
              onChange(clamped);
            }
          }}
          className="w-full min-w-0 bg-transparent font-mono text-base font-extrabold text-on-surface tabular-nums focus:outline-none"
        />
        {suffix && (
          <span className="font-mono text-xs font-bold text-on-surface-variant ml-1.5 shrink-0 select-none">
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
};

export const LegendDot: React.FC<{
  color: string;
  label: string;
  pct: number;
  amountText?: string;
}> = ({ color, label, pct, amountText }) => (
  <div className="flex items-center justify-between gap-2 bg-card-cream rounded-xl px-3 py-2 border-2 border-ink-border/20">
    <span className="inline-flex items-center gap-2 min-w-0">
      <span className={`w-3 h-3 rounded-full shrink-0 border border-ink-border/40 ${color}`} />
      <span className="truncate text-sm font-semibold text-on-surface">{label}</span>
    </span>
    <span className="font-mono text-sm font-extrabold tabular-nums text-on-surface shrink-0">
      {amountText ? `${amountText} · ` : ''}
      <span className="text-on-surface-variant font-bold">{pct}%</span>
    </span>
  </div>
);
