import React, { useEffect, useState } from 'react';
import { Show, SignInButton, useUser } from '@clerk/react';
import { IS_CLERK_CONFIGURED, isAdminUser } from '../utils/clerkConfig';

interface ReactionDef {
  id: string;
  icon: string;
  label: string;
}

const REACTIONS: ReactionDef[] = [
  { id: 'safe', icon: 'local_shipping', label: 'Safe miles' },
  { id: 'pups', icon: 'pets', label: 'Pet Rigatoni & Penne' },
  { id: 'sun', icon: 'wb_sunny', label: 'Love this stop' },
  { id: 'math', icon: 'calculate', label: 'Smart math' },
];

interface TrailNote {
  id: string;
  author: string;
  authorId?: string;
  avatarUrl?: string;
  initials: string;
  tag: string;
  createdAt: string;
  text: string;
  reply?: {
    author: string;
    createdAt: string;
    text: string;
  };
}

interface StoredEngagement {
  counts: Record<string, number>;
  myReactions: Record<string, boolean>;
  notes: TrailNote[];
}

const NOTE_TAGS = ['Road Encouragement', 'Family Check-In', 'Local Tip', 'Question'] as const;

function storageKey(slug: string): string {
  return `wh_journal_engagement_v1_${slug}`;
}

function loadEngagement(slug: string): StoredEngagement {
  const fallback: StoredEngagement = {
    counts: { safe: 0, pups: 0, sun: 0, math: 0 },
    myReactions: {},
    notes: [],
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey(slug));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredEngagement>;
    return {
      counts: { ...fallback.counts, ...(parsed.counts ?? {}) },
      myReactions: parsed.myReactions ?? {},
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    };
  } catch {
    return fallback;
  }
}

function saveEngagement(slug: string, data: StoredEngagement): void {
  try {
    window.localStorage.setItem(storageKey(slug), JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(iso).toLocaleDateString();
}

interface ComposerProps {
  onSubmit: (note: TrailNote) => void;
}

const ClerkNoteComposer: React.FC<ComposerProps> = ({ onSubmit }) => {
  const { user } = useUser();
  const [text, setText] = useState('');
  const [tag, setTag] = useState<string>(NOTE_TAGS[0]);

  const displayName =
    user?.fullName ||
    user?.firstName ||
    user?.primaryEmailAddress?.emailAddress?.split('@')[0] ||
    'Traveler';

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSubmit({
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: displayName,
      authorId: user?.id,
      avatarUrl: user?.imageUrl,
      initials: getInitials(displayName),
      tag,
      createdAt: new Date().toISOString(),
      text: trimmed,
    });
    setText('');
  };

  return (
    <div className="rounded-2xl border-2 border-ink-border bg-surface-container-low p-4 sm:p-5 space-y-4">
      <Show when="signed-out">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-extrabold text-on-surface">
              Sign in to leave a Trail Note
            </div>
            <p className="text-xs text-on-surface-variant">
              Use your Google or email account via Clerk to drop encouragement, local tips, or a hello for Rigatoni &amp; Penne.
            </p>
          </div>
          <SignInButton mode="modal">
            <button
              type="button"
              className="tactile-pill px-4 py-2 rounded-xl bg-canyon-ink text-inverse-on-surface text-xs font-extrabold uppercase inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">login</span>
              <span>Sign In to Comment</span>
            </button>
          </SignInButton>
        </div>
      </Show>

      <Show when="signed-in">
        <form onSubmit={handlePost} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {user?.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt={displayName}
                  className="w-7 h-7 rounded-full border-2 border-ink-border object-cover"
                />
              ) : (
                <span className="w-7 h-7 rounded-full border-2 border-ink-border bg-secondary-container text-on-secondary-container text-[11px] font-extrabold flex items-center justify-center">
                  {getInitials(displayName)}
                </span>
              )}
              <span className="text-xs font-extrabold text-on-surface">
                Posting as {displayName}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {NOTE_TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTag(t)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border transition-colors ${
                    tag === t
                      ? 'bg-primary text-on-primary border-ink-border'
                      : 'bg-surface text-on-surface-variant border-ink-border/20 hover:border-ink-border'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="Drop a trail note, camp tip, or boop for Rigatoni & Penne..."
            className="w-full rounded-xl border-2 border-ink-border/25 bg-surface px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!text.trim()}
              className="tactile-pill px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-extrabold uppercase inline-flex items-center gap-1.5 disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-[16px]">send</span>
              <span>Post Trail Note</span>
            </button>
          </div>
        </form>
      </Show>
    </div>
  );
};

const AdminNoteActions: React.FC<{
  note: TrailNote;
  onReply: (noteId: string, replyText: string) => void;
  onDelete: (noteId: string) => void;
}> = ({ note, onReply, onDelete }) => {
  const { user } = useUser();
  const canModerate = isAdminUser(user);
  const canDelete = canModerate || (!!user?.id && note.authorId === user.id);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');

  if (!canModerate && !canDelete) return null;

  return (
    <div className="pt-2 space-y-2">
      <div className="flex items-center gap-3 text-[11px] font-bold">
        {canModerate && !note.reply && (
          <button
            type="button"
            onClick={() => setReplyOpen((o) => !o)}
            className="text-primary hover:underline"
          >
            {replyOpen ? 'Cancel Reply' : 'Reply as Crew'}
          </button>
        )}
        {canDelete && (
          <button
            type="button"
            onClick={() => onDelete(note.id)}
            className="text-rose-600 hover:underline"
          >
            Delete
          </button>
        )}
      </div>

      {replyOpen && (
        <div className="flex gap-2">
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a crew reply..."
            className="flex-1 rounded-lg border border-ink-border/25 bg-surface px-2.5 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              if (!replyText.trim()) return;
              onReply(note.id, replyText.trim());
              setReplyText('');
              setReplyOpen(false);
            }}
            className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-extrabold"
          >
            Send
          </button>
        </div>
      )}
    </div>
  );
};

export const JournalReactionsAndNotes: React.FC<{ postSlug: string }> = ({ postSlug }) => {
  const [data, setData] = useState<StoredEngagement>(() => loadEngagement(postSlug));

  useEffect(() => {
    setData(loadEngagement(postSlug));
  }, [postSlug]);

  const update = (updater: (prev: StoredEngagement) => StoredEngagement) => {
    setData((prev) => {
      const next = updater(prev);
      saveEngagement(postSlug, next);
      return next;
    });
  };

  const toggleReaction = (id: string) => {
    update((prev) => {
      const wasActive = !!prev.myReactions[id];
      const current = prev.counts[id] ?? 0;
      return {
        ...prev,
        counts: { ...prev.counts, [id]: Math.max(0, current + (wasActive ? -1 : 1)) },
        myReactions: { ...prev.myReactions, [id]: !wasActive },
      };
    });
  };

  const addNote = (note: TrailNote) => {
    update((prev) => ({ ...prev, notes: [note, ...prev.notes] }));
  };

  const addReply = (noteId: string, replyText: string) => {
    update((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === noteId
          ? {
              ...n,
              reply: {
                author: 'Nick (Rigatoni & Penne Crew)',
                createdAt: new Date().toISOString(),
                text: replyText,
              },
            }
          : n
      ),
    }));
  };

  const deleteNote = (noteId: string) => {
    update((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  };

  return (
    <div className="space-y-5 mt-6">
      {/* Quick Road Check-In (1-Tap Reactions) */}
      <div className="tactile-card rounded-2xl p-4 sm:p-5 bg-card-cream space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
            Quick Road Check-In (1-Tap)
          </span>
          <span className="font-mono text-[11px] text-secondary font-bold">
            Tap to send encouragement
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {REACTIONS.map((r) => {
            const active = !!data.myReactions[r.id];
            const count = data.counts[r.id] ?? 0;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => toggleReaction(r.id)}
                className={`tactile-pill px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-primary-fixed/40'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{r.icon}</span>
                <span>{r.label}</span>
                <span className="font-mono text-[11px] opacity-85 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Trail Notes & Reader Board */}
      <section className="tactile-card rounded-2xl p-5 sm:p-7 bg-card-cream space-y-5">
        <div className="border-b-2 border-ink-border/15 pb-3">
          <span className="font-label-sm text-label-sm uppercase text-primary">
            Trail Notes &amp; Reader Board
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-extrabold text-on-surface">
            Leave a Note Underneath This Dispatch ({data.notes.length})
          </h2>
        </div>

        {IS_CLERK_CONFIGURED ? (
          <ClerkNoteComposer onSubmit={addNote} />
        ) : (
          <div className="rounded-xl border border-ink-border/20 bg-surface-container-low p-4 text-xs text-on-surface-variant">
            Sign-in is not configured in this local environment.
          </div>
        )}

        {data.notes.length === 0 ? (
          <p className="text-xs text-on-surface-variant py-2">
            No trail notes on this dispatch yet — be the first to say hi to Rigatoni &amp; Penne!
          </p>
        ) : (
          <div className="space-y-3.5">
            {data.notes.map((n) => (
              <div
                key={n.id}
                className="rounded-xl border-2 border-ink-border/15 bg-surface p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {n.avatarUrl ? (
                      <img
                        src={n.avatarUrl}
                        alt={n.author}
                        className="w-7 h-7 rounded-full border border-ink-border object-cover"
                      />
                    ) : (
                      <span className="w-7 h-7 rounded-full border border-ink-border bg-secondary-container text-on-secondary-container text-[11px] font-extrabold flex items-center justify-center">
                        {n.initials}
                      </span>
                    )}
                    <span className="text-xs font-extrabold text-on-surface">{n.author}</span>
                    <span className="px-2 py-0.5 rounded-full bg-topo-parchment text-[10px] font-bold uppercase text-on-surface-variant">
                      {n.tag}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-on-surface-variant">
                    {formatRelativeTime(n.createdAt)}
                  </span>
                </div>

                <p className="text-sm text-on-surface leading-relaxed">{n.text}</p>

                {n.reply && (
                  <div className="ml-4 mt-2 rounded-lg border-l-4 border-primary bg-primary-fixed/20 px-3 py-2 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-extrabold text-primary">{n.reply.author}</span>
                      <span className="font-mono text-on-surface-variant">
                        {formatRelativeTime(n.reply.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface">{n.reply.text}</p>
                  </div>
                )}

                {IS_CLERK_CONFIGURED && (
                  <AdminNoteActions note={n} onReply={addReply} onDelete={deleteNote} />
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
