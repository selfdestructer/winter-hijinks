import React from 'react';
import type { PhotoJournalEntry } from '../data/types';

interface PhotoRelicCardProps {
  entry: PhotoJournalEntry;
  onSelect?: (entry: PhotoJournalEntry) => void;
  onRemove?: (id: string) => void;
}

/**
 * Inspired by the installed `photo-relic-editorial` skill:
 * Truthful unaltered 35mm photograph above, warm paper memory print below
 * with quiet ink-block SVG relic marks, frame index, and poetic label.
 */
const RelicMark: React.FC<{ styleType: PhotoJournalEntry['relicStyle']; accent: string }> = ({
  styleType,
  accent,
}) => {
  if (styleType === 'horizon') {
    return (
      <svg viewBox="0 0 120 34" className="w-24 h-7 shrink-0" aria-hidden="true">
        <path d="M4 24 Q 34 10, 62 18 T 116 14" stroke="#1c1917" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <line x1="6" y1="27" x2="114" y2="27" stroke="#8a7268" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="94" cy="10" r="3.6" fill={accent} />
      </svg>
    );
  }
  if (styleType === 'pawtrail') {
    return (
      <svg viewBox="0 0 120 34" className="w-24 h-7 shrink-0" aria-hidden="true">
        <path d="M8 26 L36 16 L60 22 L88 11 L114 19" stroke="#1c1917" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="32" cy="11" r="2.2" fill={accent} />
        <circle cx="38" cy="9" r="2" fill={accent} />
        <circle cx="84" cy="7" r="2.2" fill="#1c1917" />
        <circle cx="90" cy="5.5" r="1.9" fill="#1c1917" />
      </svg>
    );
  }
  if (styleType === 'camp') {
    return (
      <svg viewBox="0 0 120 34" className="w-24 h-7 shrink-0" aria-hidden="true">
        <rect x="14" y="13" width="26" height="14" rx="2" fill="none" stroke="#1c1917" strokeWidth="2" />
        <circle cx="27" cy="20" r="3.5" fill={accent} />
        <line x1="48" y1="24" x2="110" y2="24" stroke="#1c1917" strokeWidth="1.8" />
        <path d="M62 24 L76 9 L90 24" stroke="#1c1917" strokeWidth="1.8" fill="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 34" className="w-24 h-7 shrink-0" aria-hidden="true">
      <path d="M6 25 H30 L42 12 H66 L76 19 H114" stroke="#1c1917" strokeWidth="2.2" fill="none" strokeLinejoin="round" />
      <rect x="86" y="7" width="14" height="5" rx="1" fill={accent} />
      <line x1="6" y1="29" x2="114" y2="29" stroke="#8a7268" strokeWidth="1" />
    </svg>
  );
};

export const PhotoRelicCard: React.FC<PhotoRelicCardProps> = ({
  entry,
  onSelect,
  onRemove,
}) => {
  return (
    <article className="group tactile-card rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      {/* Truthful unaltered photograph above */}
      <div
        className="relative aspect-[4/3] w-full overflow-hidden bg-canyon-ink cursor-pointer border-b-2 border-ink-border"
        onClick={() => onSelect?.(entry)}
      >
        <img
          src={entry.imageUrl}
          alt={entry.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-canyon-ink/85 text-inverse-on-surface font-mono text-[10px] tracking-wider border border-inverse-on-surface/20">
          {entry.frameNumber}
        </div>
        {entry.isUserUpload && onRemove && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(entry.id);
            }}
            aria-label="Remove uploaded photo"
            className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-canyon-ink/85 text-inverse-on-surface flex items-center justify-center hover:bg-tertiary transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        )}
      </div>

      {/* Warm paper Photo Relic memory plate below */}
      <div className="p-4 bg-card-cream film-grain flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-on-surface-variant">
            <span className="truncate">{entry.dateTag}</span>
            <span className="shrink-0 text-primary font-bold">{entry.coords}</span>
          </div>
          <h3 className="font-serif text-lg font-semibold text-on-surface leading-snug">
            {entry.title}
          </h3>
          <p className="text-body-sm text-on-surface-variant leading-relaxed">
            {entry.caption}
          </p>
        </div>

        <div className="pt-2.5 border-t border-outline-variant/60 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-on-surface truncate">
              {entry.location}
            </div>
            <div className="text-[10px] text-on-surface-variant">
              35mm Field Contact · Press to inspect
            </div>
          </div>
          <RelicMark styleType={entry.relicStyle} accent={entry.accentColor} />
        </div>
      </div>
    </article>
  );
};
