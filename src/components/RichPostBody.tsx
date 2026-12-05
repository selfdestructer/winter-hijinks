import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { CalculatorId, CalculatorSnapshot, PhotoJournalEntry } from '../data/types';
import {
  buildPublishedCalculatorSummary,
  CALCULATOR_ORDER,
} from '../utils/calculatorEngine';
import { PublishedCalculatorSpotlight } from './PublishedCalculatorSpotlight';

interface PinnedSnapshotBannerProps {
  snapshot: CalculatorSnapshot;
  compact?: boolean;
}

export const PinnedSnapshotBanner: React.FC<PinnedSnapshotBannerProps> = ({
  snapshot,
  compact = false,
}) => {
  const formattedDate = (() => {
    try {
      return new Date(snapshot.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return snapshot.createdAt;
    }
  })();

  return (
    <div
      className={`tactile-card rounded-2xl ${
        compact ? 'p-4' : 'p-5'
      } bg-card-cream relative overflow-hidden`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-ink-border/15">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container border border-ink-border font-label-sm text-[10px] uppercase shrink-0">
            <span className="material-symbols-outlined text-[13px] material-symbols-filled">
              push_pin
            </span>
            Pinned Math Snapshot
          </span>
          <span className="font-mono text-[11px] text-on-surface-variant truncate">
            {snapshot.stopName} · {formattedDate}
          </span>
        </div>
        <Link
          to={
            snapshot.calculatorId
              ? `/calculators?calc=${encodeURIComponent(snapshot.calculatorId)}`
              : '/calculators'
          }
          className="text-xs font-extrabold text-primary hover:underline inline-flex items-center gap-1"
        >
          <span>Inspect Live Calculator</span>
          <span className="material-symbols-outlined text-[14px]">north_east</span>
        </Link>
      </div>

      <div className="mt-3 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-headline-sm text-headline-sm text-on-surface">
            {snapshot.label}
          </h3>
          <p className="text-xs text-on-surface-variant">
            {snapshot.calculatorTitle ? `${snapshot.calculatorTitle} · ` : ''}
            {snapshot.mpg} MPG rig · ${snapshot.gasPrice.toFixed(2)}/gal fuel · Includes $
            {snapshot.pupMonthly}/mo dedicated two-pup care
            {snapshot.headlineValue ? ` · ${snapshot.headlineLabel}: ${snapshot.headlineValue}` : ''}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
          <div className="rounded-xl bg-surface-container-low border border-ink-border px-3 py-2">
            <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
              Core Floor + Pups
            </div>
            <div className="font-kpi-md text-kpi-md text-secondary tabular-nums">
              ${snapshot.coreSurvival.toLocaleString()}/mo
            </div>
          </div>
          <div className="rounded-xl bg-surface-container-low border border-ink-border px-3 py-2">
            <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
              Break-Even
            </div>
            <div className="font-kpi-md text-kpi-md text-primary tabular-nums">
              {snapshot.workdaysToBreakEven.toFixed(1)} d/mo
            </div>
          </div>
          <div className="rounded-xl bg-surface-container-low border border-ink-border px-3 py-2">
            <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
              Stacked Day Net
            </div>
            <div className="font-kpi-md text-kpi-md text-on-surface tabular-nums">
              ${snapshot.dailyNet}/day
            </div>
          </div>
          <div className="rounded-xl bg-canyon-ink text-inverse-on-surface border border-ink-border px-3 py-2">
            <div className="font-label-sm text-[10px] uppercase text-primary-fixed-dim">
              Monthly Cushion
            </div>
            <div className="font-kpi-md text-kpi-md tabular-nums">
              {snapshot.netAfterPersonal >= 0 ? '+' : '-'}$
              {Math.abs(snapshot.netAfterPersonal).toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-extrabold text-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic font-serif text-on-surface">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-topo-parchment border border-ink-border/30 font-mono text-[0.88em] text-primary"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

interface RichPostBodyProps {
  body: string;
  onSelectPhoto?: (photo: PhotoJournalEntry) => void;
}

export const RichPostBody: React.FC<RichPostBodyProps> = ({ body, onSelectPhoto }) => {
  const {
    budget,
    includePupsInCore,
    dailyBlocks,
    taxCalc,
    lodgingCalc,
    corridorCalc,
    gigMixCalc,
    mileageCalc,
    snapshots,
    allMedia,
    activeStop,
  } = useApp();

  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let keyCounter = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      blocks.push(
        <hr
          key={`hr-${keyCounter++}`}
          className="my-6 border-0 border-t-2 border-dashed border-ink-border/30"
        />
      );
      i++;
      continue;
    }

    // Embedded Calculator Card: [calc:latest], [calc:<id>], or [snapshot:<id>]
    const calcMatch = trimmed.match(/^\[calc:([^\]]+)\]$/);
    const snapMatch = trimmed.match(/^\[snapshot:([^\]]+)\]$/);
    if (calcMatch || snapMatch) {
      if (calcMatch) {
        const token = calcMatch[1].trim() as CalculatorId | 'latest';
        if (token === 'latest') {
          blocks.push(
            <div key={`calc-latest-${keyCounter++}`} className="my-5">
              <PublishedCalculatorSpotlight compact />
            </div>
          );
        } else if (CALCULATOR_ORDER.includes(token as CalculatorId)) {
          const summary = buildPublishedCalculatorSummary({
            activeCalculator: token as CalculatorId,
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
          blocks.push(
            <div
              key={`calc-${token}-${keyCounter++}`}
              className="my-5 tactile-parchment rounded-2xl p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-[10px] uppercase">
                  <span className="material-symbols-outlined text-[13px]">calculate</span>
                  {summary.calculatorTitle}
                </span>
                <Link
                  to={`/calculators?calc=${encodeURIComponent(summary.calculatorId)}`}
                  className="font-mono text-[11px] font-bold text-primary hover:underline"
                >
                  Open {summary.shortLabel} →
                </Link>
              </div>
              <div className="text-xs text-on-surface-variant">{summary.subline}</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {summary.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className={`rounded-xl border-2 border-ink-border p-3 ${
                      kpi.tone === 'ink'
                        ? 'bg-canyon-ink text-inverse-on-surface'
                        : 'bg-card-cream text-on-surface'
                    }`}
                  >
                    <div
                      className={`font-label-sm text-[10px] uppercase ${
                        kpi.tone === 'ink'
                          ? 'text-primary-fixed-dim'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {kpi.label}
                    </div>
                    <div
                      className={`font-kpi-md text-kpi-md tabular-nums ${
                        kpi.tone === 'secondary'
                          ? 'text-secondary'
                          : kpi.tone === 'primary'
                          ? 'text-primary'
                          : ''
                      }`}
                    >
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }
      } else if (snapMatch) {
        const snapId = snapMatch[1];
        const snap =
          snapshots.find((s) => s.id === snapId) ??
          snapshots.find((s) => s.pinnedToPublic) ??
          snapshots[0];
        if (snap) {
          blocks.push(
            <div key={`snap-${keyCounter++}`} className="my-5">
              <PinnedSnapshotBanner snapshot={snap} compact />
            </div>
          );
        }
      }
      i++;
      continue;
    }

    // Gallery Strip: [gallery:id1,id2,...]
    const galleryMatch = trimmed.match(/^\[gallery:([^\]]+)\]$/);
    if (galleryMatch) {
      const ids = galleryMatch[1]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const matchedPhotos = ids
        .map((id) => allMedia.find((m) => m.id === id))
        .filter((m): m is PhotoJournalEntry => Boolean(m));

      if (matchedPhotos.length > 0) {
        const gridCols =
          matchedPhotos.length === 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : matchedPhotos.length === 3
            ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-2 lg:grid-cols-4';
        blocks.push(
          <div
            key={`gal-${keyCounter++}`}
            className="my-6 p-3.5 rounded-2xl bg-surface-container-low border-2 border-ink-border shadow-tactile-sm space-y-2.5"
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
              <span>35MM CONTACT STRIP · {matchedPhotos.length} FRAMES</span>
              <span className="text-primary font-bold">CLICK FRAME TO ENLARGE</span>
            </div>
            <div className={`grid ${gridCols} gap-3`}>
              {matchedPhotos.map((photo) => (
                <figure
                  key={photo.id}
                  onClick={() => onSelectPhoto?.(photo)}
                  className="group rounded-xl overflow-hidden border-2 border-ink-border bg-card-cream cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-canyon-ink">
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="p-2.5 text-xs">
                    <div className="font-bold text-on-surface truncate">{photo.title}</div>
                    <div className="text-[11px] text-on-surface-variant truncate">
                      {photo.location}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        );
      }
      i++;
      continue;
    }

    // Standalone Inline Image: ![caption](url)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const caption = imgMatch[1];
      const url = imgMatch[2];
      const matchedMedia = allMedia.find((m) => m.imageUrl === url);
      blocks.push(
        <figure
          key={`img-${keyCounter++}`}
          onClick={() => {
            if (onSelectPhoto) {
              onSelectPhoto(
                matchedMedia ?? {
                  id: 'inline-' + keyCounter,
                  frameNumber: 'INLINE FRAME',
                  title: caption || 'Road Dispatch Frame',
                  location: activeStop.name,
                  coords: '35MM DISPATCH',
                  dateTag: 'STORY INLINE',
                  imageUrl: url,
                  caption: caption || '',
                  relicStyle: 'horizon',
                  accentColor: '#9d3e07',
                }
              );
            }
          }}
          className={`my-6 rounded-2xl overflow-hidden border-2 border-ink-border shadow-tactile-md bg-card-cream ${
            onSelectPhoto ? 'cursor-pointer' : ''
          }`}
        >
          <div className="bg-canyon-ink max-h-[520px] overflow-hidden flex items-center justify-center">
            <img
              src={url}
              alt={caption || 'Dispatch photograph'}
              loading="lazy"
              className="w-full max-h-[520px] object-cover"
            />
          </div>
          {caption && (
            <figcaption className="px-4 py-2.5 bg-topo-parchment border-t-2 border-ink-border text-xs font-serif italic text-on-surface flex items-center justify-between gap-2">
              <span>{caption}</span>
              <span className="font-mono not-italic text-[10px] text-primary shrink-0">
                FIG · 35MM
              </span>
            </figcaption>
          )}
        </figure>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h4
          key={`h3-${keyCounter++}`}
          className="mt-6 mb-2 font-headline-sm text-headline-sm text-on-surface"
        >
          {renderInlineFormatting(trimmed.slice(4))}
        </h4>
      );
      i++;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h3
          key={`h2-${keyCounter++}`}
          className="mt-7 mb-2.5 font-serif text-2xl font-extrabold text-on-surface leading-snug"
        >
          {renderInlineFormatting(trimmed.slice(3))}
        </h3>
      );
      i++;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2
          key={`h1-${keyCounter++}`}
          className="mt-8 mb-3 font-serif text-3xl font-extrabold text-on-surface leading-tight"
        >
          {renderInlineFormatting(trimmed.slice(2))}
        </h2>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={`quote-${keyCounter++}`}
          className="my-5 pl-4 pr-4 py-3.5 rounded-r-xl border-l-4 border-primary bg-surface-container-low font-serif italic text-base sm:text-lg text-on-surface leading-relaxed"
        >
          {renderInlineFormatting(quoteLines.join(' '))}
        </blockquote>
      );
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))
      ) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul
          key={`ul-${keyCounter++}`}
          className="my-4 space-y-2 pl-1 text-body-md text-on-surface/90"
        >
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
              <span>{renderInlineFormatting(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('- ') &&
      !lines[i].trim().startsWith('* ') &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^!\[([^\]]*)\]\(([^)]+)\)$/.test(lines[i].trim()) &&
      !/^\[(gallery|calc|snapshot):[^\]]+\]$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p
        key={`p-${keyCounter++}`}
        className="my-3.5 text-body-md sm:text-[16px] sm:leading-[27px] text-on-surface/90"
      >
        {renderInlineFormatting(paraLines.join(' '))}
      </p>
    );
  }

  return <div className="rich-post-body">{blocks}</div>;
};
