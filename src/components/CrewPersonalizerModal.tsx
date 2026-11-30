import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

interface CrewPersonalizerModalProps {
  open: boolean;
  onClose: () => void;
}

export const CrewPersonalizerModal: React.FC<CrewPersonalizerModalProps> = ({
  open,
  onClose,
}) => {
  const { crew, setCrew, addUserPhoto, activeStop } = useApp();
  const [pupOne, setPupOne] = useState(crew.pupOneName);
  const [pupTwo, setPupTwo] = useState(crew.pupTwoName);
  const [rig, setRig] = useState(crew.rigName);
  const [town, setTown] = useState(crew.departureTown);
  const [note, setNote] = useState(crew.targetDepartureNote);

  const [photoTitle, setPhotoTitle] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');

  if (!open) return null;

  const handleSaveCrew = (e: React.FormEvent) => {
    e.preventDefault();
    setCrew({
      pupOneName: pupOne.trim() || 'Rigatoni',
      pupTwoName: pupTwo.trim() || 'Penne',
      rigName: rig.trim() || '30-MPG Southbound Rig',
      departureTown: town.trim() || 'Bucks County, PA',
      targetDepartureNote: note.trim() || crew.targetDepartureNote,
    });
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4_000_000) {
      setUploadStatus('Please choose an image under 4 MB so it saves smoothly.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      addUserPhoto({
        id: 'user-' + Date.now(),
        frameNumber: 'USER ROLL · LIVE',
        title: photoTitle.trim() || `${pupOne} & ${pupTwo} on the Road`,
        location: activeStop.name,
        coords: `${activeStop.lat.toFixed(2)}° N, ${Math.abs(activeStop.lng).toFixed(2)}° W`,
        dateTag: `${activeStop.winterTempF}°F · MY DISPATCH`,
        imageUrl: result,
        caption:
          photoCaption.trim() ||
          'Real road dispatch added directly to the Field Contact Sheet.',
        relicStyle: 'pawtrail',
        accentColor: '#9d3e07',
        isUserUpload: true,
      });
      setPhotoTitle('');
      setPhotoCaption('');
      setUploadStatus('Photo added to your Field Journal & Family Brief!');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-canyon-ink/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto bg-card-cream border-2 border-ink-border shadow-tactile-lg rounded-t-2xl sm:rounded-2xl p-5 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-ink-border pb-3">
          <div>
            <span className="font-label-sm text-label-sm uppercase text-primary">
              Make It Truly Yours
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Your Two Pups, Rig &amp; Real Photos
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="tactile-pill w-9 h-9 rounded-lg bg-topo-parchment flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSaveCrew} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-sm text-label-sm uppercase text-on-surface-variant mb-1">
                Pup #1 Name
              </label>
              <input
                type="text"
                value={pupOne}
                onChange={(e) => setPupOne(e.target.value)}
                className="w-full rounded-lg border-2 border-ink-border bg-surface px-3 py-2 text-sm font-bold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block font-label-sm text-label-sm uppercase text-on-surface-variant mb-1">
                Pup #2 Name
              </label>
              <input
                type="text"
                value={pupTwo}
                onChange={(e) => setPupTwo(e.target.value)}
                className="w-full rounded-lg border-2 border-ink-border bg-surface px-3 py-2 text-sm font-bold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-label-sm text-label-sm uppercase text-on-surface-variant mb-1">
                Vehicle / Rig Name
              </label>
              <input
                type="text"
                value={rig}
                onChange={(e) => setRig(e.target.value)}
                className="w-full rounded-lg border-2 border-ink-border bg-surface px-3 py-2 text-sm font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block font-label-sm text-label-sm uppercase text-on-surface-variant mb-1">
                Departure Town
              </label>
              <input
                type="text"
                value={town}
                onChange={(e) => setTown(e.target.value)}
                className="w-full rounded-lg border-2 border-ink-border bg-surface px-3 py-2 text-sm font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block font-label-sm text-label-sm uppercase text-on-surface-variant mb-1">
              Note Shown on Family Brief
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-lg border-2 border-ink-border bg-surface px-3 py-2 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <button
            type="submit"
            className="w-full tactile-pill py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md uppercase"
          >
            Save Crew Names
          </button>
        </form>

        {/* Add Real Photo to Contact Sheet */}
        <div className="tactile-parchment rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">
              add_a_photo
            </span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">
              Drop a Real Photo into the Contact Sheet
            </h3>
          </div>
          <p className="text-xs text-on-surface-variant">
            Saved privately right in your browser so you can swap in real shots of your dogs, rig, or road stops anytime.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Photo title (optional)"
              value={photoTitle}
              onChange={(e) => setPhotoTitle(e.target.value)}
              className="rounded-lg border-2 border-ink-border bg-card-cream px-2.5 py-1.5 text-xs text-on-surface"
            />
            <input
              type="text"
              placeholder="Short field caption (optional)"
              value={photoCaption}
              onChange={(e) => setPhotoCaption(e.target.value)}
              className="rounded-lg border-2 border-ink-border bg-card-cream px-2.5 py-1.5 text-xs text-on-surface"
            />
          </div>
          <label className="block w-full text-center cursor-pointer tactile-pill py-2 rounded-lg bg-card-cream text-on-surface font-label-sm text-label-sm uppercase hover:bg-surface">
            Choose Photo from Device
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
          {uploadStatus && (
            <div className="text-xs font-bold text-secondary">{uploadStatus}</div>
          )}
        </div>
      </div>
    </div>
  );
};
