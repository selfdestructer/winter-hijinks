import React, { useState } from 'react';
import { ImagePlus, RotateCcw } from 'lucide-react';
import {
  PAGE_IMAGE_SLOTS,
  resetPageImage,
  setPageImage,
  usePageImages,
  type PageImageSlot,
} from '../utils/pageImages';
import { compressImageFile } from '../utils/imageCompressor';
import type { PhotoJournalEntry } from '../data/types';

interface PageImagesManagerProps {
  galleryMedia: PhotoJournalEntry[];
  onNotify: (msg: string) => void;
}

export const PageImagesManager: React.FC<PageImagesManagerProps> = ({
  galleryMedia,
  onNotify,
}) => {
  const pageImages = usePageImages();
  const [urlDrafts, setUrlDrafts] = useState<Partial<Record<PageImageSlot, string>>>({});
  const [busySlot, setBusySlot] = useState<PageImageSlot | null>(null);

  const handleFileUpload = async (slot: PageImageSlot, label: string, file: File | null) => {
    if (!file) return;
    setBusySlot(slot);
    try {
      const compressed = await compressImageFile(file, 1400, 0.82);
      setPageImage(slot, compressed.dataUrl);
      onNotify(`Updated "${label}" image!`);
    } catch {
      onNotify(`Could not process image for "${label}"`);
    } finally {
      setBusySlot(null);
    }
  };

  return (
    <div className="tactile-card rounded-2xl bg-surface-container-lowest p-4 space-y-4">
      <div>
        <h3 className="font-headline-sm text-headline-sm text-on-surface">
          Site Page Images (Easy 1-Click Replace)
        </h3>
        <p className="text-xs text-on-surface-variant">
          Upload a photo, paste any image URL, or pick from your gallery to swap the hero/banner
          image on any page instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PAGE_IMAGE_SLOTS.map((meta) => {
          const currentUrl = pageImages[meta.slot];
          const urlInput = urlDrafts[meta.slot] ?? '';
          return (
            <div
              key={meta.slot}
              className="rounded-xl border-2 border-ink-border/15 bg-surface p-3 flex flex-col gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-on-surface">{meta.label}</div>
                  <div className="text-[11px] text-on-surface-variant">
                    Page: <code>{meta.pagePath}</code>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetPageImage(meta.slot);
                    onNotify(`Reset "${meta.label}" to default`);
                  }}
                  title="Reset to default image"
                  className="p-1.5 rounded-lg border border-ink-border/20 hover:bg-surface-container text-on-surface-variant"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-ink-border/20 bg-canyon-ink">
                <img
                  src={currentUrl}
                  alt={meta.label}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Upload from device */}
              <label className="tactile-pill px-3 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{busySlot === meta.slot ? 'Optimizing…' : 'Upload New Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleFileUpload(meta.slot, meta.label, e.target.files?.[0] ?? null);
                    e.target.value = '';
                  }}
                />
              </label>

              {/* Pick from gallery */}
              {galleryMedia.length > 0 && (
                <select
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setPageImage(meta.slot, e.target.value);
                    onNotify(`Updated "${meta.label}" from Gallery!`);
                  }}
                  className="w-full rounded-lg border border-ink-border/20 bg-surface-container-lowest px-2 py-1 text-[11px] font-medium"
                >
                  <option value="">Or pick from Gallery ({galleryMedia.length})…</option>
                  {galleryMedia.map((m) => (
                    <option key={m.id} value={m.imageUrl}>
                      {m.title}
                    </option>
                  ))}
                </select>
              )}

              {/* Paste URL */}
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) =>
                    setUrlDrafts((prev) => ({ ...prev, [meta.slot]: e.target.value }))
                  }
                  placeholder="Or paste image URL…"
                  className="flex-1 min-w-0 rounded-lg border border-ink-border/20 bg-surface-container-lowest px-2 py-1 text-[11px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!urlInput.trim()) return;
                    setPageImage(meta.slot, urlInput.trim());
                    setUrlDrafts((prev) => ({ ...prev, [meta.slot]: '' }));
                    onNotify(`Updated "${meta.label}" URL!`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-topo-parchment border border-ink-border/20 text-[11px] font-extrabold"
                >
                  Set
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
