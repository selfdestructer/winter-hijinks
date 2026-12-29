import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import type { PhotoJournalEntry } from '../data/types';
import { PhotoRelicCard } from '../components/PhotoRelicCard';
import { PublishedCalculatorSpotlight } from '../components/PublishedCalculatorSpotlight';
import { PinnedSnapshotBanner, RichPostBody } from '../components/RichPostBody';
import { JournalReactionsAndNotes } from '../components/JournalReactionsAndNotes';

export const JournalPage: React.FC = () => {
  const { posts, photos, pinnedSnapshot, crew } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('view') === 'gallery' ? 'gallery' : 'stories';
  const [activeView, setActiveView] = useState<'stories' | 'gallery'>(initialTab);
  const [activeTag, setActiveTag] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoJournalEntry | null>(null);

  const publishedPosts = useMemo(
    () => posts.filter((p) => p.status === 'published'),
    [posts]
  );

  const allTags = useMemo(() => {
    const set = new Set<string>();
    publishedPosts.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return ['ALL', ...Array.from(set)];
  }, [publishedPosts]);

  const filteredPosts = useMemo(() => {
    return publishedPosts.filter((p) => {
      const tagOk = activeTag === 'ALL' || p.tags.includes(activeTag);
      const q = searchQuery.trim().toLowerCase();
      const queryOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.locationLabel.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q);
      return tagOk && queryOk;
    });
  }, [publishedPosts, activeTag, searchQuery]);

  const requestedSlug = searchParams.get('post');
  const selectedPost = useMemo(() => {
    if (requestedSlug) {
      const bySlug = filteredPosts.find((p) => p.slug === requestedSlug);
      if (bySlug) return bySlug;
    }
    return filteredPosts[0] ?? null;
  }, [filteredPosts, requestedSlug]);

  const handleSelectPost = (slug: string) => {
    setActiveView('stories');
    setSearchParams({ post: slug });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Editorial Header */}
      <section className="tactile-card rounded-2xl p-5 sm:p-7 bg-card-cream film-grain">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed border border-ink-border font-label-sm text-label-sm uppercase">
              <span className="material-symbols-outlined text-[15px]">auto_stories</span>
              Southbound Field Journal &amp; 35mm Contact Roll
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-on-surface leading-tight">
              Dispatches, Frames &amp; Real Numbers With {crew.pupOneName} &amp;{' '}
              {crew.pupTwoName}
            </h2>
            <p className="text-body-md text-on-surface-variant leading-relaxed">
              Field notes, route photography, and verified survival-floor math logged along
              the corridor from {crew.departureTown} to the winter sun.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex rounded-xl border-2 border-ink-border bg-surface-container-low p-1 gap-1">
              <button
                type="button"
                onClick={() => {
                  setActiveView('stories');
                  setSearchParams({});
                }}
                className={`px-3.5 py-2 rounded-lg font-label-sm text-label-sm uppercase inline-flex items-center gap-1.5 transition-colors ${
                  activeView === 'stories'
                    ? 'bg-canyon-ink text-inverse-on-surface'
                    : 'text-on-surface hover:bg-topo-parchment'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">article</span>
                <span>Stories ({publishedPosts.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveView('gallery');
                  setSearchParams({ view: 'gallery' });
                }}
                className={`px-3.5 py-2 rounded-lg font-label-sm text-label-sm uppercase inline-flex items-center gap-1.5 transition-colors ${
                  activeView === 'gallery'
                    ? 'bg-canyon-ink text-inverse-on-surface'
                    : 'text-on-surface hover:bg-topo-parchment'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">photo_library</span>
                <span>Full Gallery ({photos.length})</span>
              </button>
            </div>

            <Link
              to="/admin"
              className="tactile-pill px-3.5 py-2.5 rounded-xl bg-topo-parchment text-on-surface font-label-sm text-label-sm uppercase inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px] text-primary">
                dashboard_customize
              </span>
              <span>Studio</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Admin Published Most-Recent Calculator Spotlight */}
      <PublishedCalculatorSpotlight compact />

      {/* Pinned Calculator Snapshot Banner (if pinned in /admin) */}
      {pinnedSnapshot && <PinnedSnapshotBanner snapshot={pinnedSnapshot} />}

      {/* ===================================================================== */}
      {/* VIEW 1: PUBLISHED BLOG POSTS & RICH EDITORIAL READER                  */}
      {/* ===================================================================== */}
      {activeView === 'stories' && (
        <div className="space-y-5">
          {/* Filter Rail */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={`tactile-pill px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap ${
                    activeTag === tag
                      ? 'bg-primary text-on-primary'
                      : 'bg-card-cream text-on-surface'
                  }`}
                >
                  {tag === 'ALL' ? 'All Dispatches' : tag}
                </button>
              ))}
            </div>

            <input
              type="search"
              placeholder="Search dispatches or stops…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-xl border-2 border-ink-border bg-card-cream px-3.5 py-1.5 text-xs font-semibold text-on-surface sm:w-64"
            />
          </div>

          {filteredPosts.length === 0 ? (
            <div className="tactile-card rounded-2xl p-8 text-center space-y-2 bg-card-cream">
              <div className="font-headline-sm text-headline-sm text-on-surface">
                No matching dispatches yet
              </div>
              <p className="text-xs text-on-surface-variant">
                Clear your search filter or compose a new story in{' '}
                <Link to="/admin" className="text-primary font-bold underline">
                  Hijinks Studio (/admin)
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Dispatch Index (4 cols on desktop) */}
              <aside className="lg:col-span-4 space-y-3">
                <div className="font-label-sm text-label-sm uppercase text-on-surface-variant px-1">
                  Published Dispatches ({filteredPosts.length})
                </div>
                {filteredPosts.map((post) => {
                  const isCurrent = selectedPost?.id === post.id;
                  return (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => handleSelectPost(post.slug)}
                      className={`w-full text-left rounded-2xl border-2 overflow-hidden transition-all flex flex-col ${
                        isCurrent
                          ? 'bg-card-cream border-ink-border shadow-tactile-ochre'
                          : 'bg-surface-container-low border-ink-border/40 hover:bg-card-cream hover:border-ink-border'
                      }`}
                    >
                      {post.coverImage && (
                        <div className="aspect-[16/9] w-full bg-canyon-ink border-b-2 border-ink-border overflow-hidden">
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-primary font-bold">
                          <span>{post.date}</span>
                          <span className="truncate">{post.locationLabel}</span>
                        </div>
                        <h3 className="font-serif text-lg font-extrabold text-on-surface leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-xs text-on-surface-variant line-clamp-2">
                          {post.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </aside>

              {/* Main Story Reader Plate + Reactions & Trail Notes (8 cols on desktop) */}
              {selectedPost && (
                <div className="lg:col-span-8 space-y-6">
                  <article className="tactile-card rounded-2xl overflow-hidden bg-card-cream">
                    {selectedPost.coverImage && (
                      <div
                        onClick={() =>
                          setLightboxPhoto({
                            id: selectedPost.id + '-cover',
                            frameNumber: 'DISPATCH COVER',
                            title: selectedPost.title,
                            location: selectedPost.locationLabel,
                            coords: '35MM FIELD PLATE',
                            dateTag: selectedPost.date,
                            imageUrl: selectedPost.coverImage,
                            caption: selectedPost.subtitle,
                            relicStyle: 'horizon',
                            accentColor: '#9d3e07',
                          })
                        }
                        className="relative aspect-[16/9] max-h-[440px] w-full bg-canyon-ink border-b-2 border-ink-border overflow-hidden cursor-pointer group"
                      >
                        <img
                          src={selectedPost.coverImage}
                          alt={selectedPost.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-canyon-ink/85 backdrop-blur-sm text-inverse-on-surface font-mono text-[11px]">
                          <span>{selectedPost.locationLabel}</span>
                          <span className="text-primary-fixed-dim">{selectedPost.date}</span>
                        </div>
                      </div>
                    )}

                    <div className="p-5 sm:p-8 space-y-5">
                      <header className="space-y-3 border-b-2 border-ink-border/15 pb-5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {selectedPost.tags.map((t) => (
                            <span
                              key={t}
                              className="px-2.5 py-0.5 rounded-full bg-topo-parchment border border-ink-border/40 font-label-sm text-[10px] uppercase text-on-surface"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                        <h1 className="font-serif text-2xl sm:text-4xl font-extrabold text-on-surface leading-tight">
                          {selectedPost.title}
                        </h1>
                        {selectedPost.subtitle && (
                          <p className="text-body-md sm:text-lg text-on-surface-variant font-serif italic leading-relaxed">
                            {selectedPost.subtitle}
                          </p>
                        )}
                      </header>

                      <RichPostBody
                        body={selectedPost.body}
                        onSelectPhoto={(photo) => setLightboxPhoto(photo)}
                      />
                    </div>
                  </article>

                  <JournalReactionsAndNotes postSlug={selectedPost.slug} />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 2: FULL 35MM CONTACT SHEET GALLERY                               */}
      {/* ===================================================================== */}
      {activeView === 'gallery' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-label-sm text-label-sm uppercase text-primary">
                Photo Relic Contact Sheet
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface">
                All Public Gallery Frames ({photos.length})
              </h3>
            </div>
            <span className="text-xs font-mono text-on-surface-variant">
              Tap any frame to inspect full-screen
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {photos.map((photo) => (
              <PhotoRelicCard
                key={photo.id}
                entry={photo}
                onSelect={(entry) => setLightboxPhoto(entry)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal for Gallery & Inline Story Frames */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-[110] bg-canyon-ink/85 backdrop-blur-sm p-4 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl bg-card-cream border-2 border-ink-border shadow-tactile-lg rounded-2xl overflow-hidden"
            >
              <div className="bg-canyon-ink max-h-[70dvh] flex items-center justify-center relative">
                <img
                  src={lightboxPhoto.imageUrl}
                  alt={lightboxPhoto.title}
                  className="max-h-[70dvh] w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  aria-label="Close lightbox"
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-card-cream border-2 border-ink-border text-on-surface flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
              <div className="p-4 sm:p-5 bg-card-cream film-grain space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-primary font-bold">
                  <span>
                    {lightboxPhoto.frameNumber} · {lightboxPhoto.dateTag}
                  </span>
                  <span>
                    {lightboxPhoto.location} ({lightboxPhoto.coords})
                  </span>
                </div>
                <h3 className="font-serif text-xl font-extrabold text-on-surface">
                  {lightboxPhoto.title}
                </h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {lightboxPhoto.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
