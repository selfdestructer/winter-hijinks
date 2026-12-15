import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calculator,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCopy,
  CloudUpload,
  Compass,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Heading2,
  Heading3,
  Heart,
  ImagePlus,
  Images,
  Italic,
  LayoutDashboard,
  List,
  Lock,
  Minus,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  Plus,
  Quote,
  Send,
  Sparkles,
  Trash2,
  Bold,
} from 'lucide-react';
import { IRS_MILEAGE_RATE_2026_H2, useApp } from '../context/AppContext';
import { CORRIDOR_STOPS } from '../data/corridorStops';
import type { BlogPost, PhotoJournalEntry, TripLogEntry } from '../data/types';
import { RichPostBody } from '../components/RichPostBody';
import { CalculatorSuite } from '../components/CalculatorSuite';
import { AdminRoutePlanner } from '../components/AdminRoutePlanner';
import { PageImagesManager } from '../components/PageImagesManager';
import { CALCULATOR_META } from '../utils/calculatorEngine';
import {
  APPS_SCRIPT_SNIPPET,
  buildCalculatorBridgeRows,
  buildMileageLogRows,
  dispatchToSheetsWebhook,
  escapeCsvCell,
} from '../utils/sheetsExport';
import {
  compressImageFile,
  copyToClipboardSafe,
  encodeUtf8ToBase64,
  slugifyTitle,
  triggerTextDownload,
} from '../utils/imageCompressor';

type StudioTab = 'overview' | 'calculators' | 'routes' | 'composer' | 'media' | 'export';

export const AdminStudioPage: React.FC = () => {
  const {
    budget,
    updateBudgetField,
    crew,
    activeStop,
    metrics,
    mileageCalc,
    lastAdminCalculator,
    setLastAdminCalculator,
    publishedBridge,
    saveAndPublishCalculatorBridge,
    posts,
    upsertPost,
    deletePost,
    togglePostStatus,
    togglePostFamily,
    tripLogs,
    addTripLog,
    deleteTripLog,
    snapshots,
    pinnedSnapshot,
    captureSnapshot,
    togglePinSnapshot,
    deleteSnapshot,
    allMedia,
    photos,
    addUserPhoto,
    togglePhotoInGallery,
    removeUserPhoto,
    buildSiteContentPayload,
  } = useApp();

  const [activeTab, setActiveTab] = useState<StudioTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // =========================================================================
  // TAB 1 STATE: SNAPSHOT LAB & QUICK TRIP LOG FORM
  // =========================================================================
  const [snapLabel, setSnapLabel] = useState('');
  const [pinOnCapture, setPinOnCapture] = useState(true);

  const todayIso = new Date().toISOString().slice(0, 10);
  const [logDate, setLogDate] = useState(todayIso);
  const [logStopName, setLogStopName] = useState(activeStop.name);
  const [logStateCode, setLogStateCode] = useState(activeStop.stateCode);
  const [logTransitMi, setLogTransitMi] = useState('0');
  const [logBizMi, setLogBizMi] = useState('15');
  const [logHours, setLogHours] = useState('6.5');
  const [logGross, setLogGross] = useState('220');
  const [logFuel, setLogFuel] = useState('3.59');
  const [logPup, setLogPup] = useState('5');
  const [logImpulse, setLogImpulse] = useState('0');
  const [logNotes, setLogNotes] = useState('');

  const previewNetCash =
    (Number(logGross) || 0) -
    (Number(logFuel) || 0) -
    (Number(logPup) || 0) -
    (Number(logImpulse) || 0);
  const previewIrsDeduction = (Number(logBizMi) || 0) * IRS_MILEAGE_RATE_2026_H2;

  const handleQuickLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: TripLogEntry = {
      id: 'log-' + Date.now(),
      date: logDate || todayIso,
      stopName: logStopName.trim() || activeStop.name,
      stateCode: logStateCode.trim().toUpperCase() || activeStop.stateCode,
      transitMiles: Math.max(0, Number(logTransitMi) || 0),
      businessMiles: Math.max(0, Number(logBizMi) || 0),
      hoursWorked: Math.max(0, Number(logHours) || 0),
      grossEarned: Math.max(0, Number(logGross) || 0),
      fuelCost: Math.max(0, Number(logFuel) || 0),
      pupSpend: Math.max(0, Number(logPup) || 0),
      impulseSpend: Math.max(0, Number(logImpulse) || 0),
      notes: logNotes.trim(),
    };
    addTripLog(entry);
    setLogNotes('');
    notify(`Logged ${entry.stopName} entry (+$${previewNetCash.toFixed(2)} net)`);
  };

  // =========================================================================
  // TAB 2 STATE: STORY & BLOG COMPOSER
  // =========================================================================
  const [selectedPostId, setSelectedPostId] = useState<string>(
    () => posts[0]?.id ?? ''
  );
  const [postFilter, setPostFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [editorMode, setEditorMode] = useState<'split' | 'write' | 'preview'>('split');
  const [embedDrawer, setEmbedDrawer] = useState<
    null | 'image' | 'strip' | 'calc'
  >(null);
  const [stripSelectedIds, setStripSelectedIds] = useState<string[]>([]);
  const [inlineCaption, setInlineCaption] = useState('');
  const [inlineAlsoGallery, setInlineAlsoGallery] = useState(true);
  const [isCompressingInline, setIsCompressingInline] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activePost: BlogPost = useMemo(() => {
    const found = posts.find((p) => p.id === selectedPostId) ?? posts[0];
    if (found) return found;
    return {
      id: 'post-draft-init',
      slug: 'new-road-dispatch',
      title: 'Untitled Southbound Dispatch',
      subtitle: 'Notes from the corridor with Rigatoni & Penne',
      date: todayIso,
      stopId: activeStop.id,
      locationLabel: activeStop.name,
      coverImage: '/images/hero-snow-to-sun.jpg',
      body: '## Morning Check-In\n\nWrite your dispatch here...',
      tags: ['Field Dispatch'],
      status: 'draft',
      showOnFamily: false,
    };
  }, [posts, selectedPostId, todayIso, activeStop]);

  const updateActivePost = (patch: Partial<BlogPost>) => {
    const updated: BlogPost = {
      ...activePost,
      ...patch,
    };
    upsertPost(updated);
    if (selectedPostId !== updated.id) {
      setSelectedPostId(updated.id);
    }
  };

  const handleCreateNewPost = () => {
    const newPost: BlogPost = {
      id: 'post-' + Date.now(),
      slug: 'dispatch-' + todayIso + '-' + Math.floor(Math.random() * 900 + 100),
      title: 'New Corridor Dispatch',
      subtitle: `Checking in from ${activeStop.name} with ${crew.pupOneName} & ${crew.pupTwoName}`,
      date: todayIso,
      stopId: activeStop.id,
      locationLabel: activeStop.name,
      coverImage: '/images/hero-snow-to-sun.jpg',
      body: `## ${activeStop.name} Field Notes\n\nWeather is holding at **${activeStop.winterTempF}°F**. Both pups settled right in.\n\n> Keep fixed costs low and let five workdays buy the rest of the month.\n\n[calc:survival]\n`,
      tags: ['Field Dispatch', activeStop.stateCode],
      status: 'draft',
      showOnFamily: true,
    };
    upsertPost(newPost);
    setSelectedPostId(newPost.id);
    setActiveTab('composer');
    notify('Created new draft dispatch');
  };

  const insertAtCursor = (before: string, after = '', placeholder = '') => {
    const el = textareaRef.current;
    const currentBody = activePost.body;
    if (!el) {
      updateActivePost({ body: `${currentBody}\n${before}${placeholder}${after}` });
      return;
    }
    const start = el.selectionStart ?? currentBody.length;
    const end = el.selectionEnd ?? currentBody.length;
    const selected = currentBody.slice(start, end) || placeholder;
    const nextBody =
      currentBody.slice(0, start) + before + selected + after + currentBody.slice(end);
    updateActivePost({ body: nextBody });
    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const handleInlineDeviceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressingInline(true);
    try {
      const compressed = await compressImageFile(file, 1280, 0.82);
      const captionText =
        inlineCaption.trim() ||
        `${crew.pupOneName} & ${crew.pupTwoName} — ${activeStop.name}`;
      const newMedia: PhotoJournalEntry = {
        id: 'media-' + Date.now(),
        frameNumber: `EXP ${String(allMedia.length + 1).padStart(2, '0')} / 36`,
        title: captionText,
        location: activePost.locationLabel || activeStop.name,
        coords: `${activeStop.lat.toFixed(2)}° N, ${Math.abs(activeStop.lng).toFixed(2)}° W`,
        dateTag: `${activePost.date} · ${compressed.approxKB}KB`,
        imageUrl: compressed.dataUrl,
        caption: captionText,
        relicStyle: 'pawtrail',
        accentColor: '#9d3e07',
        isUserUpload: true,
        inGallery: inlineAlsoGallery,
      };
      addUserPhoto(newMedia);
      insertAtCursor(`\n![${captionText}](${compressed.dataUrl})\n`);
      setInlineCaption('');
      setEmbedDrawer(null);
      notify(
        `Compressed (${compressed.width}×${compressed.height}, ~${compressed.approxKB}KB) & inserted inline!`
      );
    } catch {
      notify('Could not compress image — try another JPEG/PNG file');
    } finally {
      setIsCompressingInline(false);
      e.target.value = '';
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1280, 0.82);
      const mediaEntry: PhotoJournalEntry = {
        id: 'cover-' + Date.now(),
        frameNumber: `COVER · ${compressed.approxKB}KB`,
        title: activePost.title || 'Dispatch Cover',
        location: activePost.locationLabel || activeStop.name,
        coords: `${activeStop.lat.toFixed(2)}° N, ${Math.abs(activeStop.lng).toFixed(2)}° W`,
        dateTag: `${activePost.date} · COVER`,
        imageUrl: compressed.dataUrl,
        caption: activePost.subtitle || activePost.title,
        relicStyle: 'horizon',
        accentColor: '#9d3e07',
        isUserUpload: true,
        inGallery: true,
      };
      addUserPhoto(mediaEntry);
      updateActivePost({ coverImage: compressed.dataUrl });
      notify(`Cover updated (~${compressed.approxKB}KB compressed JPEG)`);
    } catch {
      notify('Failed to process cover image');
    } finally {
      e.target.value = '';
    }
  };

  // =========================================================================
  // TAB 3 STATE: MEDIA & DUAL-TARGET GALLERY MANAGER
  // =========================================================================
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaLocation, setMediaLocation] = useState(activeStop.name);
  const [mediaCaption, setMediaCaption] = useState('');
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [mediaRelicStyle, setMediaRelicStyle] =
    useState<PhotoJournalEntry['relicStyle']>('horizon');
  const [mediaInGallery, setMediaInGallery] = useState(true);
  const [mediaBusy, setMediaBusy] = useState(false);

  const handleMediaFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaBusy(true);
    try {
      const compressed = await compressImageFile(file, 1280, 0.82);
      const title =
        mediaTitle.trim() || `${crew.pupOneName} & ${crew.pupTwoName} Road Frame`;
      const entry: PhotoJournalEntry = {
        id: 'media-' + Date.now(),
        frameNumber: `EXP ${String(allMedia.length + 1).padStart(2, '0')} / 36`,
        title,
        location: mediaLocation.trim() || activeStop.name,
        coords: `${activeStop.lat.toFixed(2)}° N, ${Math.abs(activeStop.lng).toFixed(2)}° W`,
        dateTag: `${todayIso} · ${compressed.approxKB}KB`,
        imageUrl: compressed.dataUrl,
        caption:
          mediaCaption.trim() ||
          'Compressed 35mm road frame captured via Hijinks Studio.',
        relicStyle: mediaRelicStyle,
        accentColor: mediaRelicStyle === 'pawtrail' ? '#3a684d' : '#9d3e07',
        isUserUpload: true,
        inGallery: mediaInGallery,
      };
      addUserPhoto(entry);
      setMediaTitle('');
      setMediaCaption('');
      notify(
        `Uploaded "${title}" (${compressed.width}×${compressed.height}, ~${compressed.approxKB}KB)`
      );
    } catch {
      notify('Could not resize/compress that image');
    } finally {
      setMediaBusy(false);
      e.target.value = '';
    }
  };

  const handleAddMediaByUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const url = mediaUrlInput.trim();
    if (!url) return;
    const title = mediaTitle.trim() || 'External Road Frame';
    const entry: PhotoJournalEntry = {
      id: 'media-' + Date.now(),
      frameNumber: `EXP ${String(allMedia.length + 1).padStart(2, '0')} / 36`,
      title,
      location: mediaLocation.trim() || activeStop.name,
      coords: `${activeStop.lat.toFixed(2)}° N, ${Math.abs(activeStop.lng).toFixed(2)}° W`,
      dateTag: `${todayIso} · LINKED`,
      imageUrl: url,
      caption: mediaCaption.trim() || title,
      relicStyle: mediaRelicStyle,
      accentColor: '#9d3e07',
      isUserUpload: true,
      inGallery: mediaInGallery,
    };
    addUserPhoto(entry);
    setMediaUrlInput('');
    setMediaTitle('');
    setMediaCaption('');
    notify(`Added "${title}" to Studio Media`);
  };

  const handleInsertMediaIntoDraft = (photo: PhotoJournalEntry) => {
    const tag = `\n![${photo.caption || photo.title}](${photo.imageUrl})\n`;
    updateActivePost({ body: `${activePost.body.trimEnd()}\n${tag}` });
    notify(`Inserted "${photo.title}" into "${activePost.title}"`);
  };

  // =========================================================================
  // TAB 4 STATE: LEDGER, GOOGLE SHEETS EXPORT & GITHUB LIVE PUBLISH
  // =========================================================================
  const [ledgerFilter, setLedgerFilter] = useState('');
  const [webhookUrl, setWebhookUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('wh_sheets_webhook_v1') ?? '';
    } catch {
      return '';
    }
  });
  const [webhookBusy, setWebhookBusy] = useState(false);
  const [scriptOpen, setScriptOpen] = useState(false);

  // Strictly local-only GitHub PAT state (NEVER hardcoded)
  const [rememberToken, setRememberToken] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem('wh_gh_pat_remember_v1'));
    } catch {
      return false;
    }
  });
  const [ghToken, setGhToken] = useState<string>(() => {
    try {
      return localStorage.getItem('wh_gh_pat_remember_v1') ?? '';
    } catch {
      return '';
    }
  });
  const [ghRepo, setGhRepo] = useState('selfdestructer/winter-hijinks');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghCommitMsg, setGhCommitMsg] = useState(
    'chore(content): publish dispatches, gallery & snapshots from Hijinks Studio'
  );
  const [publishBusy, setPublishBusy] = useState(false);
  const [publishResult, setPublishResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const handleRememberToggle = (checked: boolean) => {
    setRememberToken(checked);
    try {
      if (checked && ghToken.trim()) {
        localStorage.setItem('wh_gh_pat_remember_v1', ghToken.trim());
      } else {
        localStorage.removeItem('wh_gh_pat_remember_v1');
      }
    } catch {}
  };

  const handleTokenChange = (val: string) => {
    setGhToken(val);
    try {
      if (rememberToken && val.trim()) {
        localStorage.setItem('wh_gh_pat_remember_v1', val.trim());
      } else if (!val.trim()) {
        localStorage.removeItem('wh_gh_pat_remember_v1');
      }
    } catch {}
  };

  // Filtered Ledger & Totals
  const filteredLogs = useMemo(() => {
    const q = ledgerFilter.trim().toLowerCase();
    if (!q) return tripLogs;
    return tripLogs.filter(
      (l) =>
        l.stopName.toLowerCase().includes(q) ||
        l.stateCode.toLowerCase().includes(q) ||
        l.notes.toLowerCase().includes(q) ||
        l.date.includes(q)
    );
  }, [tripLogs, ledgerFilter]);

  const ledgerTotals = useMemo(() => {
    return filteredLogs.reduce(
      (acc, l) => {
        const net = l.grossEarned - l.fuelCost - l.pupSpend - l.impulseSpend;
        const irs = l.businessMiles * IRS_MILEAGE_RATE_2026_H2;
        return {
          transitMiles: acc.transitMiles + l.transitMiles,
          businessMiles: acc.businessMiles + l.businessMiles,
          hoursWorked: acc.hoursWorked + l.hoursWorked,
          grossEarned: acc.grossEarned + l.grossEarned,
          fuelCost: acc.fuelCost + l.fuelCost,
          pupSpend: acc.pupSpend + l.pupSpend,
          impulseSpend: acc.impulseSpend + l.impulseSpend,
          netCash: acc.netCash + net,
          irsWriteOff: acc.irsWriteOff + irs,
        };
      },
      {
        transitMiles: 0,
        businessMiles: 0,
        hoursWorked: 0,
        grossEarned: 0,
        fuelCost: 0,
        pupSpend: 0,
        impulseSpend: 0,
        netCash: 0,
        irsWriteOff: 0,
      }
    );
  }, [filteredLogs]);

  // All-trip KPI totals (unfiltered) for Overview header
  const allBizMiles = useMemo(
    () => tripLogs.reduce((sum, l) => sum + l.businessMiles, 0),
    [tripLogs]
  );
  const allIrsWriteOff = allBizMiles * IRS_MILEAGE_RATE_2026_H2;
  const publishedPostsCount = useMemo(
    () => posts.filter((p) => p.status === 'published').length,
    [posts]
  );
  const draftPostsCount = posts.length - publishedPostsCount;

  const filteredComposerPosts = useMemo(() => {
    if (postFilter === 'all') return posts;
    return posts.filter((p) => p.status === postFilter);
  }, [posts, postFilter]);

  // Sheets TSV & CSV Builders
  const buildSnapshotRows = (sep: '\t' | ',') => {
    const headers = [
      'Label',
      'CreatedAt',
      'Stop',
      'MPG',
      'GasPrice',
      'CoreSurvivalPlusPups',
      'PupMonthly',
      'BreakEvenDays',
      'FreedomMargin',
      'NetAfterPersonal',
      'DailyGross',
      'DailyNet',
      'TwelveWkSaved',
      'PinnedToPublic',
    ];
    const source =
      snapshots.length > 0
        ? snapshots
        : [
            {
              id: 'live',
              label: 'Live Calculator State',
              createdAt: new Date().toISOString(),
              stopName: activeStop.name,
              mpg: budget.mpg,
              gasPrice: budget.gasPrice,
              coreSurvival: Math.round(metrics.totalCoreSurvival),
              pupMonthly: Math.round(metrics.pupMonthlyTotal),
              workdaysToBreakEven: Number(metrics.workdaysToBreakEven.toFixed(1)),
              freedomMargin: Math.round(metrics.freedomMargin),
              netAfterPersonal: Math.round(metrics.netAfterPersonal),
              dailyGross: Math.round(metrics.dailyGross),
              dailyNet: Math.round(metrics.dailyNetDirect),
              twelveWkSaved: Math.round(metrics.twelveWkImpulseSaved),
              pinnedToPublic: false,
            },
          ];
    const formatCell = sep === ',' ? escapeCsvCell : (v: string | number | boolean) => String(v).replace(/\t|\n/g, ' ');
    const rows = source.map((s) =>
      [
        s.label,
        s.createdAt,
        s.stopName,
        s.mpg,
        s.gasPrice,
        s.coreSurvival,
        s.pupMonthly,
        s.workdaysToBreakEven,
        s.freedomMargin,
        s.netAfterPersonal,
        s.dailyGross,
        s.dailyNet,
        s.twelveWkSaved,
        s.pinnedToPublic,
      ]
        .map(formatCell)
        .join(sep)
    );
    return [headers.join(sep), ...rows].join('\n');
  };

  const buildLedgerRows = (sep: '\t' | ',') => {
    const headers = [
      'Date',
      'StopName',
      'State',
      'TransitMiles',
      'BusinessMiles',
      'HoursWorked',
      'GrossEarned',
      'FuelCost',
      'PupSpend',
      'ImpulseSpend',
      'NetCashFlow',
      'IRS_H2_076_WriteOff',
      'Notes',
    ];
    const formatCell = sep === ',' ? escapeCsvCell : (v: string | number | boolean) => String(v).replace(/\t|\n/g, ' ');
    const rows = tripLogs.map((l) => {
      const net = (l.grossEarned - l.fuelCost - l.pupSpend - l.impulseSpend).toFixed(2);
      const irs = (l.businessMiles * IRS_MILEAGE_RATE_2026_H2).toFixed(2);
      return [
        l.date,
        l.stopName,
        l.stateCode,
        l.transitMiles,
        l.businessMiles,
        l.hoursWorked,
        l.grossEarned.toFixed(2),
        l.fuelCost.toFixed(2),
        l.pupSpend.toFixed(2),
        l.impulseSpend.toFixed(2),
        net,
        irs,
        l.notes,
      ]
        .map(formatCell)
        .join(sep);
    });
    return [headers.join(sep), ...rows].join('\n');
  };

  const handleSendWebhook = async () => {
    const url = webhookUrl.trim();
    if (!url) {
      notify('Paste your Google Apps Script Web App URL first');
      return;
    }
    try {
      localStorage.setItem('wh_sheets_webhook_v1', url);
    } catch {}

    setWebhookBusy(true);
    const { bridge, snapshot } = saveAndPublishCalculatorBridge(lastAdminCalculator, {
      pinSnapshot: true,
    });

    try {
      await dispatchToSheetsWebhook({
        url,
        bridge,
        snapshot,
        latestLog: tripLogs[0] ?? null,
      });
      notify(
        `Saved "${bridge.summary.shortLabel}" & dispatched bridge, snapshot, trip & mileage rows to Google Sheets!`
      );
    } catch {
      notify('Network error reaching Google Apps Script URL');
    } finally {
      setWebhookBusy(false);
    }
  };

  const handlePublishToGitHub = async () => {
    const token = ghToken.trim();
    const repo = ghRepo.trim();
    if (!token) {
      setPublishResult({
        ok: false,
        text: 'Enter a GitHub Personal Access Token (repo contents write scope) to commit live.',
      });
      return;
    }
    if (!repo.includes('/')) {
      setPublishResult({
        ok: false,
        text: 'Repository must be in owner/repo format (e.g. selfdestructer/winter-hijinks).',
      });
      return;
    }

    setPublishBusy(true);
    setPublishResult(null);

    const apiUrl = `https://api.github.com/repos/${repo}/contents/public/content/site-content.json`;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    };

    try {
      let existingSha: string | undefined;
      const getRes = await fetch(
        `${apiUrl}?ref=${encodeURIComponent(ghBranch.trim() || 'main')}`,
        { headers }
      );
      if (getRes.ok) {
        const meta = (await getRes.json()) as { sha?: string };
        existingSha = meta.sha;
      } else if (getRes.status !== 404) {
        const errBody = await getRes.text();
        throw new Error(`GitHub GET failed (${getRes.status}): ${errBody.slice(0, 140)}`);
      }

      const payloadJson = JSON.stringify(buildSiteContentPayload(false), null, 2);
      const encodedContent = encodeUtf8ToBase64(payloadJson);

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          message:
            ghCommitMsg.trim() ||
            'chore(content): update public/content/site-content.json via Hijinks Studio',
          content: encodedContent,
          branch: ghBranch.trim() || 'main',
          ...(existingSha ? { sha: existingSha } : {}),
        }),
      });

      if (!putRes.ok) {
        const errText = await putRes.text();
        throw new Error(`GitHub PUT failed (${putRes.status}): ${errText.slice(0, 160)}`);
      }

      setPublishResult({
        ok: true,
        text: `Committed public/content/site-content.json (${publishedBridge.summary.shortLabel}) to ${repo}@${
          ghBranch.trim() || 'main'
        }! Vercel will deploy updates to life.ettilapse.com automatically.`,
      });
      notify('Published live to GitHub!');
    } catch (err) {
      setPublishResult({
        ok: false,
        text: err instanceof Error ? err.message : 'GitHub publish request failed.',
      });
    } finally {
      setPublishBusy(false);
    }
  };

  const navItems: {
    id: StudioTab;
    label: string;
    shortLabel: string;
    sub: string;
    icon: React.FC<{ className?: string }>;
    badge?: string;
  }[] = [
    {
      id: 'overview',
      label: 'Overview & Snapshot Lab',
      shortLabel: 'Overview',
      sub: 'Live KPIs, quick sliders & road log',
      icon: LayoutDashboard,
      badge: pinnedSnapshot ? 'PINNED' : undefined,
    },
    {
      id: 'calculators',
      label: 'Calculators Bridge (7 Tools)',
      shortLabel: 'Calculators',
      sub: 'Edit any calc, save & push to Sheets',
      icon: Calculator,
      badge: CALCULATOR_META[lastAdminCalculator].shortLabel.split('.')[0],
    },
    {
      id: 'routes',
      label: 'Route & POI Map Planner',
      shortLabel: 'Route Map',
      sub: 'OSM/OSRM stops, Street View & CSV',
      icon: Compass,
      badge: String(CORRIDOR_STOPS.length),
    },
    {
      id: 'composer',
      label: 'Story & Blog Composer',
      shortLabel: 'Composer',
      sub: 'Markdown, inline photos & calc embeds',
      icon: BookOpen,
      badge: `${publishedPostsCount}/${posts.length}`,
    },
    {
      id: 'media',
      label: 'Media & Gallery Manager',
      shortLabel: 'Media',
      sub: 'Canvas resize, Gallery + Draft dual target',
      icon: Images,
      badge: String(allMedia.length),
    },
    {
      id: 'export',
      label: 'Sheets, Ledger & Publish',
      shortLabel: 'Sheets & Live',
      sub: 'TSV/CSV, Apps Script & GitHub CMS',
      icon: FileSpreadsheet,
      badge: String(tripLogs.length),
    },
  ];

  const activeNavMeta = navItems.find((n) => n.id === activeTab) ?? navItems[0];

  return (
    <div className="flex flex-col gap-4">
      {/* Toast Notification Pill */}
      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-[80] tactile-ink rounded-xl px-4 py-2.5 text-xs font-bold flex items-center gap-2 shadow-tactile-lg">
          <Sparkles className="w-4 h-4 text-primary-fixed-dim shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Studio Header Strip (next-shadcn-admin-dashboard style) */}
      <div className="tactile-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-card-cream">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            title={sidebarCollapsed ? 'Expand Studio sidebar' : 'Collapse Studio sidebar'}
            className="hidden lg:inline-flex w-9 h-9 rounded-lg bg-surface-container-low border-2 border-ink-border items-center justify-center text-on-surface hover:bg-topo-parchment transition-colors shrink-0"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-on-surface-variant">
              <span className="font-bold text-primary">HIJINKS STUDIO</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="truncate">{activeNavMeta.label}</span>
            </div>
            <h2 className="font-headline-sm text-headline-sm text-on-surface truncate">
              Back-Office Command · {crew.pupOneName} &amp; {crew.pupTwoName} Edition
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container border border-ink-border font-mono text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            LOCAL AUTO-SAVE
          </span>
          <Link
            to="/journal"
            className="tactile-pill px-3 py-1.5 rounded-xl bg-topo-parchment text-on-surface font-label-sm text-label-sm uppercase inline-flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-primary" />
            <span>View Public /journal</span>
          </Link>
          <button
            type="button"
            onClick={handleCreateNewPost}
            className="tactile-pill px-3 py-1.5 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm uppercase inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Dispatch</span>
          </button>
        </div>
      </div>

      {/* Responsive Mobile Tab Pills (< lg) */}
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`tactile-pill px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap inline-flex items-center gap-1.5 shrink-0 ${
                isActive
                  ? 'bg-canyon-ink text-inverse-on-surface'
                  : 'bg-card-cream text-on-surface'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-primary-fixed-dim" />
              <span>{item.shortLabel}</span>
              {item.badge && (
                <span className="px-1.5 py-0.2 rounded bg-primary/20 text-[10px] font-mono tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Studio Shell: Collapsible Sidebar + Workspace Canvas */}
      <div className="flex items-start gap-5">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 tactile-card rounded-2xl p-2.5 bg-card-cream transition-all duration-200 sticky top-[126px] ${
            sidebarCollapsed ? 'w-[68px]' : 'w-64'
          }`}
        >
          <div className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`w-full rounded-xl p-2.5 text-left transition-all flex items-center gap-2.5 border-2 ${
                    isActive
                      ? 'bg-canyon-ink text-inverse-on-surface border-ink-border shadow-[2px_2px_0px_#9d3e07]'
                      : 'bg-transparent text-on-surface border-transparent hover:bg-surface-container-low hover:border-ink-border/20'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-primary-fixed-dim' : 'text-primary'
                    }`}
                  />
                  {!sidebarCollapsed && (
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold truncate">
                          {item.shortLabel}
                        </span>
                        {item.badge && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tabular-nums ${
                              isActive
                                ? 'bg-primary text-on-primary'
                                : 'bg-topo-parchment text-on-surface'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <div
                        className={`text-[11px] truncate ${
                          isActive
                            ? 'text-inverse-on-surface/70'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {item.sub}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {!sidebarCollapsed && (
            <div className="mt-4 pt-3 border-t-2 border-ink-border/15 space-y-2 px-1">
              <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                Active Corridor Hub
              </div>
              <div className="rounded-xl bg-surface-container-low border border-ink-border p-2.5 text-xs space-y-1">
                <div className="font-extrabold text-on-surface flex items-center justify-between">
                  <span className="truncate">{activeStop.name}</span>
                  <span className="font-mono text-primary tabular-nums">
                    {activeStop.winterTempF}°F
                  </span>
                </div>
                <div className="text-[11px] text-on-surface-variant">
                  {activeStop.taxTier} · ${activeStop.gasPriceNov2026.toFixed(2)}/gal
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Active Tab Workspace */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* =============================================================== */}
          {/* TAB 1: OVERVIEW & CALCULATOR SNAPSHOT LAB                       */}
          {/* =============================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* Top 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="tactile-card rounded-2xl p-4 bg-card-cream space-y-1">
                  <div className="flex items-center justify-between text-xs text-on-surface-variant">
                    <span className="font-label-sm uppercase">
                      Core + {crew.pupOneName} &amp; {crew.pupTwoName}
                    </span>
                    <Calculator className="w-4 h-4 text-secondary" />
                  </div>
                  <div className="font-kpi-lg text-kpi-lg text-secondary tabular-nums">
                    ${Math.round(metrics.totalCoreSurvival).toLocaleString()}/mo
                  </div>
                  <div className="text-xs text-on-surface-variant tabular-nums">
                    ${Math.round(metrics.soloCoreSurvival)} solo + ${metrics.pupMonthlyTotal}{' '}
                    two-pup care
                  </div>
                </div>

                <div className="tactile-card rounded-2xl p-4 bg-card-cream space-y-1">
                  <div className="flex items-center justify-between text-xs text-on-surface-variant">
                    <span className="font-label-sm uppercase">Break-Even Pace</span>
                    <Compass className="w-4 h-4 text-primary" />
                  </div>
                  <div className="font-kpi-lg text-kpi-lg text-primary tabular-nums">
                    {metrics.canBreakEven ? `${metrics.workdaysToBreakEven.toFixed(1)} d/mo` : 'N/A'}
                  </div>
                  <div className="text-xs text-on-surface-variant tabular-nums">
                    ${Math.round(metrics.dailyNetDirect)}/day net · {metrics.freeDaysPerMonth}{' '}
                    free days/mo
                  </div>
                </div>

                <div className="tactile-card rounded-2xl p-4 bg-card-cream space-y-1">
                  <div className="flex items-center justify-between text-xs text-on-surface-variant">
                    <span className="font-label-sm uppercase">
                      Logged Biz Miles &amp; IRS
                    </span>
                    <FileSpreadsheet className="w-4 h-4 text-primary" />
                  </div>
                  <div className="font-kpi-lg text-kpi-lg text-on-surface tabular-nums">
                    ${allIrsWriteOff.toFixed(2)}
                  </div>
                  <div className="text-xs text-on-surface-variant tabular-nums">
                    {allBizMiles.toFixed(0)} biz mi logged @ $0.76/mi H2 rate
                  </div>
                </div>

                <div className="tactile-ink rounded-2xl p-4 space-y-1">
                  <div className="flex items-center justify-between text-xs text-primary-fixed-dim">
                    <span className="font-label-sm uppercase">Dispatches &amp; Roll</span>
                    <Camera className="w-4 h-4 text-primary-fixed-dim" />
                  </div>
                  <div className="font-kpi-lg text-kpi-lg text-inverse-on-surface tabular-nums">
                    {publishedPostsCount} Live · {photos.length} Frames
                  </div>
                  <div className="text-xs text-inverse-on-surface/75 tabular-nums">
                    {draftPostsCount} drafts · {snapshots.length} saved snapshots
                  </div>
                </div>
              </div>

              {/* Split Row: Live Calculator Quick-Tweak Lab + Log Today's Road/Work Entry */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Left 7 Cols: Quick-Tweak Sliders & Snapshot Pinning */}
                <section className="xl:col-span-7 tactile-card rounded-2xl p-5 bg-card-cream space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink-border/15 pb-3">
                    <div>
                      <span className="font-label-sm text-label-sm uppercase text-primary">
                        Live Synced With /calculators &amp; Visitor Spotlight
                      </span>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">
                        Calculator Scenario Lab &amp; Public Snapshot Pinning
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('calculators')}
                        className="tactile-pill px-3 py-1 rounded-lg bg-canyon-ink text-inverse-on-surface text-xs font-extrabold inline-flex items-center gap-1"
                      >
                        <Calculator className="w-3.5 h-3.5 text-primary-fixed-dim" />
                        <span>Open All 7 Calculators</span>
                      </button>
                      <Link
                        to="/calculators"
                        className="text-xs font-extrabold text-primary hover:underline inline-flex items-center gap-1"
                      >
                        <span>Public View</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {[
                      {
                        key: 'income' as const,
                        label: 'Monthly Target Income',
                        min: 800,
                        max: 4500,
                        step: 50,
                        fmt: (v: number) => `$${v}/mo`,
                      },
                      {
                        key: 'mpg' as const,
                        label: 'Rig Fuel Economy',
                        min: 15,
                        max: 50,
                        step: 1,
                        fmt: (v: number) => `${v} MPG`,
                      },
                      {
                        key: 'transitMiles' as const,
                        label: 'Monthly Transit Miles',
                        min: 0,
                        max: 2000,
                        step: 25,
                        fmt: (v: number) => `${v} mi`,
                      },
                      {
                        key: 'localMiles' as const,
                        label: 'Monthly Local Work Miles',
                        min: 0,
                        max: 1200,
                        step: 25,
                        fmt: (v: number) => `${v} mi`,
                      },
                      {
                        key: 'lodging' as const,
                        label: 'Monthly Lodging / Camp',
                        min: 0,
                        max: 1400,
                        step: 25,
                        fmt: (v: number) => `$${v}/mo`,
                      },
                      {
                        key: 'pupFoodTreats' as const,
                        label: 'Two-Pup Food & Treats',
                        min: 40,
                        max: 260,
                        step: 5,
                        fmt: (v: number) => `$${v}/mo`,
                      },
                      {
                        key: 'firewallCapPerStop' as const,
                        label: 'Pump Impulse Cap / Stop',
                        min: 0,
                        max: 18,
                        step: 1,
                        fmt: (v: number) => `$${v}/stop`,
                      },
                    ].map((ctrl) => (
                      <div
                        key={ctrl.key}
                        className="rounded-xl bg-surface-container-low border border-ink-border/40 p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-on-surface">{ctrl.label}</span>
                          <span className="font-mono font-bold text-primary tabular-nums">
                            {ctrl.fmt(budget[ctrl.key])}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={ctrl.min}
                          max={ctrl.max}
                          step={ctrl.step}
                          value={budget[ctrl.key]}
                          onChange={(e) => {
                            setLastAdminCalculator('survival');
                            updateBudgetField(ctrl.key, Number(e.target.value));
                          }}
                          className="stitch-slider"
                        />
                      </div>
                    ))}

                    {/* Direct Self-Input Fuel Price ($/gal) */}
                    <label className="rounded-xl bg-surface-container-low border border-ink-border/40 p-3 space-y-1.5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-on-surface">Fuel Price ($/gal)</span>
                        <span className="font-mono text-[10px] font-bold text-on-surface-variant">
                          SELF-INPUT
                        </span>
                      </div>
                      <div className="flex items-center rounded-lg border-2 border-ink-border bg-card-cream px-2.5 py-1">
                        <span className="font-mono text-xs font-bold text-primary mr-1">$</span>
                        <input
                          type="number"
                          min={0.5}
                          max={12}
                          step={0.01}
                          value={budget.gasPrice}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setLastAdminCalculator('survival');
                            updateBudgetField(
                              'gasPrice',
                              Number.isFinite(val) ? Math.max(0.5, val) : 3.59
                            );
                          }}
                          className="w-full bg-transparent font-mono text-xs font-extrabold text-on-surface tabular-nums focus:outline-none"
                        />
                        <span className="font-mono text-[11px] font-bold text-on-surface-variant ml-1">
                          /gal
                        </span>
                      </div>
                    </label>
                  </div>

                  {/* Capture Snapshot Bar */}
                  <div className="rounded-xl bg-topo-parchment border-2 border-ink-border p-3.5 space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        value={snapLabel}
                        onChange={(e) => setSnapLabel(e.target.value)}
                        placeholder={`Snapshot label (e.g. "${activeStop.name} Winter Floor")`}
                        className="flex-1 rounded-lg border-2 border-ink-border bg-card-cream px-3 py-2 text-xs font-semibold text-on-surface"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (pinOnCapture) {
                            const { bridge } = saveAndPublishCalculatorBridge('survival', {
                              label: snapLabel || undefined,
                              pinSnapshot: true,
                            });
                            setSnapLabel('');
                            notify(
                              `Saved "${bridge.label}" to Visitor Spotlight & pinned to /journal & /family!`
                            );
                          } else {
                            const snap = captureSnapshot(snapLabel, false, 'survival');
                            setSnapLabel('');
                            notify(`Captured snapshot "${snap.label}"`);
                          }
                        }}
                        className="tactile-pill px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm uppercase inline-flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <Pin className="w-3.5 h-3.5" />
                        <span>Capture Calculator Snapshot</span>
                      </button>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pinOnCapture}
                        onChange={(e) => setPinOnCapture(e.target.checked)}
                        className="w-4 h-4 accent-[#9d3e07]"
                      />
                      <span>
                        Pin this snapshot banner to public <code>/journal</code> &amp;{' '}
                        <code>/family</code> pages
                      </span>
                    </label>
                  </div>

                  {/* Saved Snapshots List */}
                  <div className="space-y-2">
                    <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                      Saved Calculator Snapshots ({snapshots.length})
                    </div>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {snapshots.map((snap) => (
                        <div
                          key={snap.id}
                          className={`rounded-xl border-2 p-3 flex flex-wrap items-center justify-between gap-2 text-xs ${
                            snap.pinnedToPublic
                              ? 'bg-secondary-container/45 border-secondary'
                              : 'bg-surface-container-low border-ink-border/40'
                          }`}
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-extrabold text-on-surface truncate flex items-center gap-1.5">
                              <span>{snap.label}</span>
                              {snap.pinnedToPublic && (
                                <span className="px-1.5 py-0.5 rounded bg-secondary text-on-secondary font-mono text-[10px]">
                                  PINNED PUBLIC
                                </span>
                              )}
                            </div>
                            <div className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                              ${snap.coreSurvival}/mo floor · {snap.workdaysToBreakEven}d
                              break-even · +${snap.netAfterPersonal}/mo cushion · ID:{' '}
                              {snap.id}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                togglePinSnapshot(snap.id);
                                notify(
                                  snap.pinnedToPublic
                                    ? 'Unpinned snapshot from public pages'
                                    : `Pinned "${snap.label}" to /journal & /family`
                                );
                              }}
                              className={`tactile-pill px-2.5 py-1 rounded-lg font-label-sm text-[10px] uppercase inline-flex items-center gap-1 ${
                                snap.pinnedToPublic
                                  ? 'bg-secondary text-on-secondary'
                                  : 'bg-card-cream text-on-surface'
                              }`}
                            >
                              <Pin className="w-3 h-3" />
                              <span>{snap.pinnedToPublic ? 'Pinned' : 'Pin Public'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSnapshot(snap.id)}
                              aria-label="Delete snapshot"
                              className="p-1.5 rounded-lg border border-ink-border/30 text-on-surface-variant hover:bg-error-container hover:text-on-error-container"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Right 5 Cols: Quick Log Today's Road / Work Entry */}
                <section className="xl:col-span-5 tactile-card rounded-2xl p-5 bg-card-cream space-y-4">
                  <div className="border-b-2 border-ink-border/15 pb-3">
                    <span className="font-label-sm text-label-sm uppercase text-secondary">
                      1-Minute Road &amp; Work Logger
                    </span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      Log Today’s Miles, Shift &amp; Pup Spend
                    </h3>
                  </div>

                  <form onSubmit={handleQuickLogSubmit} className="space-y-3">
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="col-span-1">
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Date
                        </label>
                        <input
                          type="date"
                          value={logDate}
                          onChange={(e) => setLogDate(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono text-on-surface"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Corridor Stop Preset
                        </label>
                        <select
                          value=""
                          onChange={(e) => {
                            const found = CORRIDOR_STOPS.find(
                              (s) => s.id === e.target.value
                            );
                            if (found) {
                              setLogStopName(found.name);
                              setLogStateCode(found.stateCode);
                            }
                          }}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-semibold text-on-surface"
                        >
                          <option value="">Jump-fill from corridor hub…</option>
                          {CORRIDOR_STOPS.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({s.stateCode})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="col-span-2">
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Stop / Town Name
                        </label>
                        <input
                          type="text"
                          value={logStopName}
                          onChange={(e) => setLogStopName(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-bold text-on-surface"
                        />
                      </div>
                      <div>
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          State
                        </label>
                        <input
                          type="text"
                          maxLength={5}
                          value={logStateCode}
                          onChange={(e) => setLogStateCode(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono font-bold uppercase text-on-surface"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Transit Mi
                        </label>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          value={logTransitMi}
                          onChange={(e) => setLogTransitMi(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Biz Mi ($0.76)
                        </label>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          value={logBizMi}
                          onChange={(e) => setLogBizMi(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Work Hrs
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={logHours}
                          onChange={(e) => setLogHours(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="block font-label-sm text-[10px] uppercase text-secondary mb-1">
                          Gross ($)
                        </label>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          value={logGross}
                          onChange={(e) => setLogGross(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono font-bold tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Fuel ($)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={logFuel}
                          onChange={(e) => setLogFuel(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Pups ($)
                        </label>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          value={logPup}
                          onChange={(e) => setLogPup(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Impulse ($)
                        </label>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          value={logImpulse}
                          onChange={(e) => setLogImpulse(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                        Shift / Trail Notes
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 2 store audits + morning AI writing sprint + desert wash walk"
                        value={logNotes}
                        onChange={(e) => setLogNotes(e.target.value)}
                        className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-1.5 text-xs text-on-surface"
                      />
                    </div>

                    {/* Auto-computed preview */}
                    <div className="rounded-xl bg-topo-parchment border border-ink-border p-3 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-on-surface-variant block text-[10px] uppercase font-bold">
                          Auto Net Cash Flow
                        </span>
                        <span
                          className={`font-mono font-extrabold text-sm tabular-nums ${
                            previewNetCash >= 0 ? 'text-secondary' : 'text-error'
                          }`}
                        >
                          {previewNetCash >= 0 ? '+' : '-'}$
                          {Math.abs(previewNetCash).toFixed(2)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-on-surface-variant block text-[10px] uppercase font-bold">
                          IRS H2 Deduction
                        </span>
                        <span className="font-mono font-extrabold text-sm text-primary tabular-nums">
                          ${previewIrsDeduction.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full tactile-pill py-2.5 rounded-xl bg-secondary text-on-secondary font-label-md text-label-md uppercase inline-flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Append to Trip &amp; Business Ledger</span>
                    </button>
                  </form>
                </section>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 1B: CALCULATORS BRIDGE (ALL 7 TOOLS + SHEETS EXPORT)        */}
          {/* =============================================================== */}
          {activeTab === 'calculators' && (
            <CalculatorSuite
              mode="admin"
              webhookUrl={webhookUrl}
              onWebhookUrlChange={(url) => {
                setWebhookUrl(url);
                try {
                  localStorage.setItem('wh_sheets_webhook_v1', url);
                } catch {}
              }}
              onNotify={notify}
              onGoToPublishTab={() => setActiveTab('export')}
            />
          )}

          {/* =============================================================== */}
          {/* TAB 2: STORY & BLOG COMPOSER                                    */}
          {/* =============================================================== */}
          {activeTab === 'routes' && (
            <AdminRoutePlanner onNotify={notify} />
          )}

          {activeTab === 'composer' && (
            <div className="space-y-4">
              {/* Post Switcher & Status Strip */}
              <div className="tactile-card rounded-2xl p-4 bg-card-cream space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {(['all', 'published', 'draft'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setPostFilter(f)}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold uppercase border ${
                          postFilter === f
                            ? 'bg-canyon-ink text-inverse-on-surface border-ink-border'
                            : 'bg-surface-container-low text-on-surface-variant border-ink-border/20'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleCreateNewPost}
                    className="tactile-pill px-3 py-1.5 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm uppercase inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Post</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                  {filteredComposerPosts.map((p) => {
                    const isSelected = p.id === activePost.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => setSelectedPostId(p.id)}
                        className={`rounded-xl border-2 p-3 cursor-pointer transition-all flex flex-col justify-between gap-2 ${
                          isSelected
                            ? 'bg-primary-fixed/45 border-ink-border shadow-tactile-sm'
                            : 'bg-surface-container-low border-ink-border/30 hover:border-ink-border'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                                p.status === 'published'
                                  ? 'bg-secondary-container text-on-secondary-container border border-secondary'
                                  : 'bg-topo-parchment text-on-surface-variant border border-ink-border/30'
                              }`}
                            >
                              {p.status}
                            </span>
                            <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                              {p.date}
                            </span>
                          </div>
                          <div className="font-extrabold text-xs text-on-surface line-clamp-1">
                            {p.title}
                          </div>
                          <div className="text-[11px] text-on-surface-variant truncate">
                            {p.locationLabel}
                          </div>
                        </div>

                        <div
                          className="flex items-center justify-between pt-2 border-t border-ink-border/15"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                togglePostStatus(p.id);
                                notify(
                                  p.status === 'published'
                                    ? `Moved "${p.title}" to Drafts`
                                    : `Published "${p.title}" to /journal!`
                                );
                              }}
                              className="px-2 py-0.5 rounded bg-card-cream border border-ink-border text-[10px] font-bold hover:bg-topo-parchment"
                            >
                              {p.status === 'published' ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => togglePostFamily(p.id)}
                              title="Toggle visibility on /family brief"
                              className={`p-1 rounded border ${
                                p.showOnFamily
                                  ? 'bg-secondary-container text-on-secondary-container border-secondary'
                                  : 'bg-card-cream text-on-surface-variant border-ink-border/30'
                              }`}
                            >
                              <Heart className="w-3 h-3" />
                            </button>
                          </div>
                          {posts.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                deletePost(p.id);
                                notify(`Deleted "${p.title}"`);
                              }}
                              className="p-1 rounded text-on-surface-variant hover:text-error"
                              aria-label="Delete post"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active Post Metadata + Toolbar + Split Editor/Preview */}
              <div className="tactile-card rounded-2xl p-5 bg-card-cream space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-6">
                    <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                      Story Headline
                    </label>
                    <input
                      type="text"
                      value={activePost.title}
                      onChange={(e) =>
                        updateActivePost({
                          title: e.target.value,
                          slug: slugifyTitle(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-2 text-sm font-extrabold text-on-surface"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={activePost.date}
                      onChange={(e) => updateActivePost({ date: e.target.value })}
                      className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-2 text-xs font-mono"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                      Corridor Stop Link
                    </label>
                    <select
                      value={activePost.stopId ?? ''}
                      onChange={(e) => {
                        const st = CORRIDOR_STOPS.find((s) => s.id === e.target.value);
                        updateActivePost({
                          stopId: e.target.value || undefined,
                          ...(st ? { locationLabel: st.name } : {}),
                        });
                      }}
                      className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-2 text-xs font-semibold"
                    >
                      <option value="">Custom Location</option>
                      {CORRIDOR_STOPS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-5">
                    <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                      Subtitle / Standfirst
                    </label>
                    <input
                      type="text"
                      value={activePost.subtitle}
                      onChange={(e) => updateActivePost({ subtitle: e.target.value })}
                      className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-1.5 text-xs text-on-surface"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                      Location Dateline
                    </label>
                    <input
                      type="text"
                      value={activePost.locationLabel}
                      onChange={(e) =>
                        updateActivePost({ locationLabel: e.target.value })
                      }
                      className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-1.5 text-xs font-semibold text-on-surface"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                      Cover Image (URL or Device Compress)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={activePost.coverImage}
                        onChange={(e) => updateActivePost({ coverImage: e.target.value })}
                        className="flex-1 min-w-0 rounded-lg border-2 border-ink-border bg-surface-container-low px-2.5 py-1.5 text-xs font-mono"
                      />
                      <label className="tactile-pill px-2.5 py-1.5 rounded-lg bg-topo-parchment text-xs font-bold cursor-pointer inline-flex items-center gap-1 shrink-0">
                        <Camera className="w-3.5 h-3.5 text-primary" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCoverUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[220px]">
                    <input
                      type="text"
                      value={activePost.tags.join(', ')}
                      onChange={(e) =>
                        updateActivePost({
                          tags: e.target.value
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean),
                        })
                      }
                      placeholder="Tags (comma-separated)"
                      className="rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-1.5 text-xs font-semibold flex-1 max-w-xs"
                    />
                    <label className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activePost.showOnFamily}
                        onChange={(e) =>
                          updateActivePost({ showOnFamily: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#3a684d]"
                      />
                      <span>Show on /family</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const nextStatus =
                          activePost.status === 'published' ? 'draft' : 'published';
                        updateActivePost({ status: nextStatus });
                        notify(
                          nextStatus === 'published'
                            ? `Published "${activePost.title}" to /journal!`
                            : 'Switched post to Draft'
                        );
                      }}
                      className={`tactile-pill px-3.5 py-1.5 rounded-xl font-label-sm text-label-sm uppercase inline-flex items-center gap-1.5 ${
                        activePost.status === 'published'
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-primary text-on-primary'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>
                        {activePost.status === 'published'
                          ? 'Published (Click to Draft)'
                          : 'Publish to /journal'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Formatting & Rich Embed Toolbar */}
                <div className="rounded-xl bg-topo-parchment border-2 border-ink-border p-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => insertAtCursor('\n## ', '\n', 'Section Heading')}
                      title="Heading 2"
                      className="px-2 py-1.5 rounded-lg bg-card-cream border border-ink-border/40 hover:border-ink-border text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Heading2 className="w-3.5 h-3.5" />
                      <span>H2</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('\n### ', '\n', 'Subheading')}
                      title="Heading 3"
                      className="px-2 py-1.5 rounded-lg bg-card-cream border border-ink-border/40 hover:border-ink-border text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Heading3 className="w-3.5 h-3.5" />
                      <span>H3</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('**', '**', 'bold text')}
                      title="Bold"
                      className="p-1.5 rounded-lg bg-card-cream border border-ink-border/40 hover:border-ink-border"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('*', '*', 'italic note')}
                      title="Italic"
                      className="p-1.5 rounded-lg bg-card-cream border border-ink-border/40 hover:border-ink-border"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertAtCursor('\n> ', '\n', 'Pull-quote or road reflection...')
                      }
                      title="Blockquote"
                      className="p-1.5 rounded-lg bg-card-cream border border-ink-border/40 hover:border-ink-border"
                    >
                      <Quote className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('\n- ', '', 'Trail or budget note')}
                      title="Bullet List"
                      className="p-1.5 rounded-lg bg-card-cream border border-ink-border/40 hover:border-ink-border"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => insertAtCursor('\n---\n')}
                      title="Horizontal Divider"
                      className="p-1.5 rounded-lg bg-card-cream border border-ink-border/40 hover:border-ink-border"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>

                    <span className="mx-1 h-5 w-px bg-ink-border/25" />

                    <button
                      type="button"
                      onClick={() =>
                        setEmbedDrawer((d) => (d === 'image' ? null : 'image'))
                      }
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold inline-flex items-center gap-1 ${
                        embedDrawer === 'image'
                          ? 'bg-primary text-on-primary border-ink-border'
                          : 'bg-card-cream text-on-surface border-ink-border'
                      }`}
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>+ Inline Image</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setEmbedDrawer((d) => (d === 'strip' ? null : 'strip'))
                      }
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold inline-flex items-center gap-1 ${
                        embedDrawer === 'strip'
                          ? 'bg-primary text-on-primary border-ink-border'
                          : 'bg-card-cream text-on-surface border-ink-border'
                      }`}
                    >
                      <Images className="w-3.5 h-3.5" />
                      <span>+ Photo Strip</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setEmbedDrawer((d) => (d === 'calc' ? null : 'calc'))
                      }
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold inline-flex items-center gap-1 ${
                        embedDrawer === 'calc'
                          ? 'bg-secondary text-on-secondary border-ink-border'
                          : 'bg-secondary-container text-on-secondary-container border-ink-border'
                      }`}
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>+ Embed Calculator Card</span>
                    </button>
                  </div>

                  {/* Editor Pane Switch */}
                  <div className="flex items-center gap-1 bg-card-cream rounded-lg p-0.5 border border-ink-border">
                    {(['split', 'write', 'preview'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setEditorMode(m)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold uppercase ${
                          editorMode === m
                            ? 'bg-canyon-ink text-inverse-on-surface'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Contextual Rich Embed Drawers */}
                {embedDrawer === 'image' && (
                  <div className="rounded-xl bg-surface-container-low border-2 border-ink-border p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-on-surface">
                        Insert Inline Photo at Cursor (Upload Compressed JPEG or Pick Existing)
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary cursor-pointer">
                        <input
                          type="checkbox"
                          checked={inlineAlsoGallery}
                          onChange={(e) => setInlineAlsoGallery(e.target.checked)}
                          className="w-4 h-4 accent-[#3a684d]"
                        />
                        <span>Also include uploaded photo in public Site Gallery</span>
                      </label>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Caption for uploaded photo (optional)"
                        value={inlineCaption}
                        onChange={(e) => setInlineCaption(e.target.value)}
                        className="flex-1 rounded-lg border-2 border-ink-border bg-card-cream px-3 py-1.5 text-xs"
                      />
                      <label className="tactile-pill px-3.5 py-1.5 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm uppercase cursor-pointer inline-flex items-center justify-center gap-1.5">
                        <Camera className="w-3.5 h-3.5" />
                        <span>
                          {isCompressingInline
                            ? 'Compressing…'
                            : 'Upload & Insert Inline'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleInlineDeviceUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-1">
                      {allMedia.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            insertAtCursor(
                              `\n![${m.caption || m.title}](${m.imageUrl})\n`
                            );
                            setEmbedDrawer(null);
                          }}
                          className="group rounded-lg overflow-hidden border border-ink-border bg-card-cream text-left hover:border-primary"
                        >
                          <img
                            src={m.imageUrl}
                            alt={m.title}
                            className="w-full aspect-[4/3] object-cover"
                          />
                          <div className="p-1.5 text-[10px] font-bold truncate">
                            {m.title}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {embedDrawer === 'strip' && (
                  <div className="rounded-xl bg-surface-container-low border-2 border-ink-border p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-on-surface">
                        Select 2–4 Frames for Horizontal Contact Strip ({stripSelectedIds.length}{' '}
                        selected)
                      </span>
                      <button
                        type="button"
                        disabled={stripSelectedIds.length < 2}
                        onClick={() => {
                          insertAtCursor(`\n[gallery:${stripSelectedIds.join(',')}]\n`);
                          setStripSelectedIds([]);
                          setEmbedDrawer(null);
                        }}
                        className="tactile-pill px-3 py-1 rounded-lg bg-primary text-on-primary text-xs font-extrabold disabled:opacity-40"
                      >
                        Insert [gallery:…] Strip
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                      {allMedia.map((m) => {
                        const chosen = stripSelectedIds.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              setStripSelectedIds((prev) =>
                                prev.includes(m.id)
                                  ? prev.filter((x) => x !== m.id)
                                  : prev.length < 4
                                  ? [...prev, m.id]
                                  : prev
                              )
                            }
                            className={`rounded-lg overflow-hidden border-2 text-left ${
                              chosen
                                ? 'border-primary ring-2 ring-primary'
                                : 'border-ink-border/40 bg-card-cream'
                            }`}
                          >
                            <img
                              src={m.imageUrl}
                              alt={m.title}
                              className="w-full aspect-[4/3] object-cover"
                            />
                            <div className="p-1.5 text-[10px] font-bold truncate">
                              {chosen ? '✓ ' : ''}
                              {m.title}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {embedDrawer === 'calc' && (
                  <div className="rounded-xl bg-surface-container-low border-2 border-ink-border p-3.5 space-y-2.5">
                    <div className="text-xs font-extrabold text-on-surface">
                      Choose a Live or Saved Calculator Card to Embed Inside the Story
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          insertAtCursor('\n[calc:latest]\n');
                          setEmbedDrawer(null);
                        }}
                        className="tactile-pill px-3 py-2 rounded-xl bg-primary text-on-primary text-xs font-extrabold"
                      >
                        + Admin Most Recent Calculator ([calc:latest])
                      </button>
                      {(
                        [
                          ['survival', '1. Survival & Firewall'],
                          ['daily', '2. Daily Workday Stack'],
                          ['tax', '3. 2026 Tax & States'],
                          ['lodging', '4. Lodging & House-Sits'],
                          ['corridor', '5. Route Fuel & Runway'],
                          ['gigmix', '6. Platform Mix & Yield'],
                          ['mileage', '7. Tank & Mileage Log'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            insertAtCursor(`\n[calc:${id}]\n`);
                            setEmbedDrawer(null);
                          }}
                          className="tactile-pill px-3 py-2 rounded-xl bg-card-cream text-xs font-extrabold"
                        >
                          + {label} ([calc:{id}])
                        </button>
                      ))}
                      {snapshots.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            insertAtCursor(`\n[snapshot:${s.id}]\n`);
                            setEmbedDrawer(null);
                          }}
                          className="tactile-pill px-3 py-2 rounded-xl bg-secondary-container text-on-secondary-container text-xs font-extrabold"
                        >
                          + Snapshot: {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Split-Pane Markdown Editor & Live Rich Preview */}
                <div
                  className={`grid gap-4 ${
                    editorMode === 'split'
                      ? 'grid-cols-1 lg:grid-cols-2'
                      : 'grid-cols-1'
                  }`}
                >
                  {editorMode !== 'preview' && (
                    <div className="flex flex-col">
                      <div className="font-label-sm text-[10px] uppercase text-on-surface-variant mb-1 flex items-center justify-between">
                        <span>Markdown + Hijinks Blocks Source</span>
                        <span className="font-mono">
                          {activePost.body.length.toLocaleString()} chars
                        </span>
                      </div>
                      <textarea
                        ref={textareaRef}
                        rows={18}
                        value={activePost.body}
                        onChange={(e) => updateActivePost({ body: e.target.value })}
                        className="w-full rounded-xl border-2 border-ink-border bg-surface-container-low p-3.5 font-mono text-xs sm:text-[13px] leading-relaxed text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  )}

                  {editorMode !== 'write' && (
                    <div className="flex flex-col">
                      <div className="font-label-sm text-[10px] uppercase text-primary mb-1 flex items-center justify-between">
                        <span>Live /journal Article Preview</span>
                        <span>{activePost.status.toUpperCase()}</span>
                      </div>
                      <div className="rounded-xl border-2 border-ink-border bg-surface p-4 sm:p-5 max-h-[540px] overflow-y-auto space-y-4">
                        {activePost.coverImage && (
                          <div className="rounded-xl overflow-hidden border-2 border-ink-border aspect-[16/9] bg-canyon-ink">
                            <img
                              src={activePost.coverImage}
                              alt={activePost.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="space-y-1.5 border-b border-ink-border/15 pb-3">
                          <div className="font-mono text-[11px] text-primary font-bold">
                            {activePost.date} · {activePost.locationLabel}
                          </div>
                          <h2 className="font-serif text-2xl font-extrabold text-on-surface leading-tight">
                            {activePost.title}
                          </h2>
                          {activePost.subtitle && (
                            <p className="text-xs text-on-surface-variant leading-relaxed">
                              {activePost.subtitle}
                            </p>
                          )}
                        </div>
                        <RichPostBody body={activePost.body} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 3: MEDIA & DUAL-TARGET GALLERY MANAGER                      */}
          {/* =============================================================== */}
          {activeTab === 'media' && (
            <div className="space-y-5">
              <PageImagesManager galleryMedia={allMedia} onNotify={notify} />

              {/* Upload / Add by URL Panel */}
              <div className="tactile-card rounded-2xl p-5 bg-card-cream space-y-4">
                <div className="border-b-2 border-ink-border/15 pb-3">
                  <span className="font-label-sm text-label-sm uppercase text-primary">
                    HTML5 Canvas Resizer (Max 1280px · JPEG 0.82)
                  </span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    Upload Road Photos Once — Use in Site Gallery, Inline in Stories, or Both
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Photo title (e.g. Dawn Over Quartzsite)"
                    value={mediaTitle}
                    onChange={(e) => setMediaTitle(e.target.value)}
                    className="rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-2 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    placeholder="Location label"
                    value={mediaLocation}
                    onChange={(e) => setMediaLocation(e.target.value)}
                    className="rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-2 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    placeholder="35mm caption / field note"
                    value={mediaCaption}
                    onChange={(e) => setMediaCaption(e.target.value)}
                    className="rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-2 text-xs"
                  />
                  <select
                    value={mediaRelicStyle}
                    onChange={(e) =>
                      setMediaRelicStyle(
                        e.target.value as PhotoJournalEntry['relicStyle']
                      )
                    }
                    className="rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-2 text-xs font-semibold"
                  >
                    <option value="horizon">Relic Mark: Horizon</option>
                    <option value="pawtrail">Relic Mark: Pawtrail</option>
                    <option value="camp">Relic Mark: Camp</option>
                    <option value="canyon">Relic Mark: Canyon</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-on-surface cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mediaInGallery}
                      onChange={(e) => setMediaInGallery(e.target.checked)}
                      className="w-4 h-4 accent-[#3a684d]"
                    />
                    <span>
                      Show in public Site Gallery (uncheck to keep inline-blog-only)
                    </span>
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="tactile-pill px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm uppercase cursor-pointer inline-flex items-center gap-1.5">
                      <Camera className="w-4 h-4" />
                      <span>
                        {mediaBusy ? 'Compressing…' : 'Upload & Compress from Device'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleMediaFileUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <form
                  onSubmit={handleAddMediaByUrl}
                  className="pt-3 border-t border-ink-border/15 flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    placeholder="Or paste an image URL (/images/... or https://...)"
                    value={mediaUrlInput}
                    onChange={(e) => setMediaUrlInput(e.target.value)}
                    className="flex-1 rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-1.5 text-xs font-mono"
                  />
                  <button
                    type="submit"
                    className="tactile-pill px-4 py-1.5 rounded-xl bg-topo-parchment text-on-surface font-label-sm text-label-sm uppercase"
                  >
                    Add by URL
                  </button>
                </form>
              </div>

              {/* Media Library Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {allMedia.map((item) => {
                  const inGal = item.inGallery !== false;
                  const mdTag = `![${item.caption || item.title}](${item.imageUrl})`;
                  return (
                    <div
                      key={item.id}
                      className="tactile-card rounded-2xl overflow-hidden bg-card-cream flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-[4/3] bg-canyon-ink border-b-2 border-ink-border">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-canyon-ink/85 text-inverse-on-surface font-mono text-[10px]">
                            {item.id}
                          </span>
                          <span
                            className={`absolute top-2 right-2 px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                              inGal
                                ? 'bg-secondary text-on-secondary'
                                : 'bg-topo-parchment text-on-surface'
                            }`}
                          >
                            {inGal ? 'IN GALLERY' : 'BLOG INLINE ONLY'}
                          </span>
                        </div>

                        <div className="p-3.5 space-y-1">
                          <div className="font-extrabold text-sm text-on-surface truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] font-mono text-primary truncate">
                            {item.location}
                          </div>
                          <p className="text-xs text-on-surface-variant line-clamp-2">
                            {item.caption}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 bg-surface-container-low border-t border-ink-border/20 space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={inGal}
                              onChange={() => togglePhotoInGallery(item.id)}
                              className="w-4 h-4 accent-[#3a684d]"
                            />
                            <span>In Site Gallery</span>
                          </label>
                          {item.isUserUpload && (
                            <button
                              type="button"
                              onClick={() => {
                                removeUserPhoto(item.id);
                                notify(`Removed "${item.title}"`);
                              }}
                              className="text-xs text-error font-bold inline-flex items-center gap-1 hover:underline"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await copyToClipboardSafe(mdTag);
                              notify('Copied Markdown image tag!');
                            }}
                            className="tactile-pill px-2.5 py-1.5 rounded-lg bg-card-cream text-[11px] font-extrabold inline-flex items-center justify-center gap-1"
                          >
                            <ClipboardCopy className="w-3 h-3" />
                            <span>Copy ![tag]</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInsertMediaIntoDraft(item)}
                            className="tactile-pill px-2.5 py-1.5 rounded-lg bg-primary text-on-primary text-[11px] font-extrabold inline-flex items-center justify-center gap-1"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Insert in Draft</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 4: SHEETS EXPORT, TRIP LEDGER & LIVE GITHUB PUBLISH         */}
          {/* =============================================================== */}
          {activeTab === 'export' && (
            <div className="space-y-5">
              {/* Trip & Business Ledger Table */}
              <section className="tactile-card rounded-2xl p-5 bg-card-cream space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink-border/15 pb-3">
                  <div>
                    <span className="font-label-sm text-label-sm uppercase text-primary">
                      Audit-Ready Road &amp; Shift Records
                    </span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      Trip &amp; Business Ledger ({filteredLogs.length} entries)
                    </h3>
                  </div>
                  <input
                    type="text"
                    placeholder="Filter by state, hub, or notes…"
                    value={ledgerFilter}
                    onChange={(e) => setLedgerFilter(e.target.value)}
                    className="rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-1.5 text-xs font-semibold"
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead>
                      <tr className="border-b-2 border-ink-border bg-surface-container-low font-mono text-[11px] uppercase text-on-surface-variant">
                        <th className="py-2.5 px-2.5">Date</th>
                        <th className="py-2.5 px-2.5">Stop / State</th>
                        <th className="py-2.5 px-2 text-right">Transit Mi</th>
                        <th className="py-2.5 px-2 text-right">Biz Mi</th>
                        <th className="py-2.5 px-2 text-right">Hrs</th>
                        <th className="py-2.5 px-2 text-right">Gross</th>
                        <th className="py-2.5 px-2 text-right">Fuel+Pup+Imp</th>
                        <th className="py-2.5 px-2 text-right">Net Cash</th>
                        <th className="py-2.5 px-2 text-right">IRS ($0.76)</th>
                        <th className="py-2.5 px-2.5">Notes</th>
                        <th className="py-2.5 px-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-border/15">
                      {filteredLogs.map((l) => {
                        const spend = l.fuelCost + l.pupSpend + l.impulseSpend;
                        const net = l.grossEarned - spend;
                        const irs = l.businessMiles * IRS_MILEAGE_RATE_2026_H2;
                        return (
                          <tr key={l.id} className="hover:bg-surface-container-low/60">
                            <td className="py-2.5 px-2.5 font-mono whitespace-nowrap">
                              {l.date}
                            </td>
                            <td className="py-2.5 px-2.5 font-bold whitespace-nowrap">
                              {l.stopName}{' '}
                              <span className="font-mono text-primary">
                                ({l.stateCode})
                              </span>
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono">
                              {l.transitMiles}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold">
                              {l.businessMiles}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono">
                              {l.hoursWorked}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-secondary">
                              ${l.grossEarned.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono text-on-surface-variant">
                              ${spend.toFixed(2)}
                            </td>
                            <td
                              className={`py-2.5 px-2 text-right font-mono font-extrabold ${
                                net >= 0 ? 'text-secondary' : 'text-error'
                              }`}
                            >
                              {net >= 0 ? '+' : '-'}${Math.abs(net).toFixed(2)}
                            </td>
                            <td className="py-2.5 px-2 text-right font-mono font-bold text-primary">
                              ${irs.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-2.5 max-w-[220px] truncate text-on-surface-variant">
                              {l.notes}
                            </td>
                            <td className="py-2.5 px-2 text-right">
                              <button
                                type="button"
                                onClick={() => deleteTripLog(l.id)}
                                className="p-1 text-on-surface-variant hover:text-error"
                                aria-label="Delete log row"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-ink-border bg-topo-parchment font-mono font-extrabold text-xs">
                        <td className="py-2.5 px-2.5" colSpan={2}>
                          TOTALS ({filteredLogs.length} ROWS)
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          {ledgerTotals.transitMiles}
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          {ledgerTotals.businessMiles}
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          {ledgerTotals.hoursWorked.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-2 text-right text-secondary">
                          ${ledgerTotals.grossEarned.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          $
                          {(
                            ledgerTotals.fuelCost +
                            ledgerTotals.pupSpend +
                            ledgerTotals.impulseSpend
                          ).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2 text-right text-secondary">
                          +${ledgerTotals.netCash.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-2 text-right text-primary">
                          ${ledgerTotals.irsWriteOff.toFixed(2)}
                        </td>
                        <td colSpan={2} />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>

              {/* Two-Column Bottom Row: Shared Google Sheets Export + GitHub Live Publish */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {/* Shared Google Sheets Export Panel */}
                <section className="tactile-card rounded-2xl p-5 bg-card-cream space-y-4">
                  <div className="border-b-2 border-ink-border/15 pb-3">
                    <span className="font-label-sm text-label-sm uppercase text-secondary">
                      Zero-Friction Spreadsheet Pipeline
                    </span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      Shared Google Sheets Export (TSV, CSV &amp; Live Webhook)
                    </h3>
                  </div>

                  {/* 1. One-Click TSV Copy for Ctrl+V into Google Sheets */}
                  <div className="space-y-2">
                    <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                      1. Instant Paste into Google Sheets (Tab-Separated)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={async () => {
                          const { bridge: latest } = saveAndPublishCalculatorBridge(lastAdminCalculator, {
                            pinSnapshot: true,
                          });
                          await copyToClipboardSafe(
                            buildCalculatorBridgeRows(latest, '\t')
                          );
                          notify(
                            `Published "${latest.summary.shortLabel}" live & copied TSV for Google Sheets!`
                          );
                        }}
                        className="tactile-pill p-3 rounded-xl bg-primary-fixed/35 text-left space-y-0.5"
                      >
                        <div className="text-xs font-extrabold text-on-surface flex items-center gap-1.5">
                          <ClipboardCopy className="w-3.5 h-3.5 text-primary" />
                          <span>Copy Active Calculator Bridge (TSV)</span>
                        </div>
                        <div className="text-[11px] text-on-surface-variant truncate">
                          {publishedBridge.summary.shortLabel} ({publishedBridge.summary.headlineValue})
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          await copyToClipboardSafe(
                            buildMileageLogRows(mileageCalc.entries, '\t')
                          );
                          notify(
                            'Copied Fuel & Tank Mileage Log (TSV) — paste into Google Sheets!'
                          );
                        }}
                        className="tactile-pill p-3 rounded-xl bg-surface-container-low text-left space-y-0.5"
                      >
                        <div className="text-xs font-extrabold text-on-surface flex items-center gap-1.5">
                          <ClipboardCopy className="w-3.5 h-3.5 text-primary" />
                          <span>Copy Tank Mileage Log (TSV)</span>
                        </div>
                        <div className="text-[11px] text-on-surface-variant">
                          All {mileageCalc.entries.length} fill-ups, 1/2 &amp; 1/4 tank runs
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          await copyToClipboardSafe(buildSnapshotRows('\t'));
                          notify(
                            'Copied Calculator Snapshots (TSV) — press Ctrl+V in Google Sheets!'
                          );
                        }}
                        className="tactile-pill p-3 rounded-xl bg-surface-container-low text-left space-y-0.5"
                      >
                        <div className="text-xs font-extrabold text-on-surface flex items-center gap-1.5">
                          <ClipboardCopy className="w-3.5 h-3.5 text-primary" />
                          <span>Copy Calculator Snapshot (TSV)</span>
                        </div>
                        <div className="text-[11px] text-on-surface-variant">
                          Headers + {Math.max(1, snapshots.length)} row(s) ready for Ctrl+V
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          await copyToClipboardSafe(buildLedgerRows('\t'));
                          notify(
                            'Copied Full Trip Ledger (TSV) — press Ctrl+V in Google Sheets!'
                          );
                        }}
                        className="tactile-pill p-3 rounded-xl bg-surface-container-low text-left space-y-0.5"
                      >
                        <div className="text-xs font-extrabold text-on-surface flex items-center gap-1.5">
                          <ClipboardCopy className="w-3.5 h-3.5 text-secondary" />
                          <span>Copy Full Trip Ledger (TSV)</span>
                        </div>
                        <div className="text-[11px] text-on-surface-variant">
                          All {tripLogs.length} trip &amp; IRS $0.76/mi rows
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* 2. Download CSV */}
                  <div className="space-y-2">
                    <div className="font-label-sm text-[10px] uppercase text-on-surface-variant">
                      2. Download CSV Files
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const { bridge: latest } = saveAndPublishCalculatorBridge(lastAdminCalculator, {
                            pinSnapshot: true,
                          });
                          triggerTextDownload(
                            `winter-hijinks-calc-bridge-${todayIso}.csv`,
                            buildCalculatorBridgeRows(latest, ','),
                            'text/csv;charset=utf-8'
                          );
                          notify(
                            `Published "${latest.summary.shortLabel}" live to page & downloaded CSV!`
                          );
                        }}
                        className="tactile-pill px-3 py-2 rounded-xl bg-primary-fixed/40 text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5 text-primary" />
                        <span>Active Calc CSV (Auto-Publishes)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          triggerTextDownload(
                            `winter-hijinks-tank-mileage-${todayIso}.csv`,
                            buildMileageLogRows(mileageCalc.entries, ','),
                            'text/csv;charset=utf-8'
                          )
                        }
                        className="tactile-pill px-3 py-2 rounded-xl bg-topo-parchment text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5 text-primary" />
                        <span>Tank Mileage CSV</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          triggerTextDownload(
                            `winter-hijinks-snapshots-${todayIso}.csv`,
                            buildSnapshotRows(','),
                            'text/csv;charset=utf-8'
                          )
                        }
                        className="tactile-pill px-3 py-2 rounded-xl bg-topo-parchment text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5 text-primary" />
                        <span>Snapshots CSV</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          triggerTextDownload(
                            `winter-hijinks-trip-ledger-${todayIso}.csv`,
                            buildLedgerRows(','),
                            'text/csv;charset=utf-8'
                          )
                        }
                        className="tactile-pill px-3 py-2 rounded-xl bg-topo-parchment text-xs font-extrabold inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5 text-secondary" />
                        <span>Trip Ledger CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* 3. Live Google Apps Script Webhook Sync */}
                  <div className="rounded-xl bg-surface-container-low border-2 border-ink-border p-3.5 space-y-3">
                    <div className="font-label-sm text-[10px] uppercase text-primary">
                      3. 1-Click Live Google Apps Script Webhook Sync
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        placeholder="https://script.google.com/macros/s/.../exec"
                        value={webhookUrl}
                        onChange={(e) => setWebhookUrl(e.target.value)}
                        className="flex-1 rounded-lg border-2 border-ink-border bg-card-cream px-3 py-2 text-xs font-mono"
                      />
                      <button
                        type="button"
                        disabled={webhookBusy}
                        onClick={handleSendWebhook}
                        className="tactile-pill px-4 py-2 rounded-xl bg-secondary text-on-secondary font-label-sm text-label-sm uppercase inline-flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>
                          {webhookBusy ? 'Sending…' : 'Send to Shared Google Sheet'}
                        </span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setScriptOpen((o) => !o)}
                      className="text-xs font-extrabold text-primary inline-flex items-center gap-1"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          scriptOpen ? 'rotate-180' : ''
                        }`}
                      />
                      <span>Copy Google Apps Script Setup (Bridge + Snapshots + Ledger + Mileage)</span>
                    </button>

                    {scriptOpen && (
                      <div className="space-y-2 pt-1">
                        <p className="text-[11px] text-on-surface-variant leading-relaxed">
                          Open your shared Google Sheet →{' '}
                          <strong>Extensions → Apps Script</strong> → paste this{' '}
                          <code>doPost(e)</code> snippet →{' '}
                          <strong>Deploy → New deployment → Web app (Anyone)</strong> and
                          paste the Web App URL above:
                        </p>
                        <pre className="rounded-lg bg-canyon-ink text-inverse-on-surface p-3 font-mono text-[10px] overflow-x-auto leading-relaxed">
                          {APPS_SCRIPT_SNIPPET}
                        </pre>
                        <button
                          type="button"
                          onClick={async () => {
                            await copyToClipboardSafe(APPS_SCRIPT_SNIPPET);
                            notify('Copied Google Apps Script snippet!');
                          }}
                          className="tactile-pill px-3 py-1.5 rounded-lg bg-card-cream text-xs font-extrabold inline-flex items-center gap-1.5"
                        >
                          <ClipboardCopy className="w-3.5 h-3.5" />
                          <span>Copy Apps Script Code</span>
                        </button>
                      </div>
                    )}
                  </div>
                </section>

                {/* Publish to Live Site (GitHub Contents API) + JSON Backup */}
                <section className="tactile-card rounded-2xl p-5 bg-card-cream space-y-4">
                  <div className="border-b-2 border-ink-border/15 pb-3">
                    <span className="font-label-sm text-label-sm uppercase text-primary">
                      GitHub-as-CMS → Vercel Auto-Deploy
                    </span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">
                      Publish Live to life.ettilapse.com &amp; JSON Backup
                    </h3>
                  </div>

                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    Commits updated <code>public/content/site-content.json</code> ({publishedPostsCount}{' '}
                    published post{publishedPostsCount === 1 ? '' : 's'}, {snapshots.length}{' '}
                    snapshot{snapshots.length === 1 ? '' : 's'}, custom gallery frames, and active visitor calculator{' '}
                    <strong>{publishedBridge.summary.shortLabel}</strong> ={' '}
                    <strong>{publishedBridge.summary.headlineValue}</strong>) straight to GitHub so visitors see your latest saved calculator in ~20s.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                        GitHub Personal Access Token (Stored Only in Your Browser If Checked)
                      </label>
                      <div className="relative">
                        <Lock className="w-3.5 h-3.5 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          autoComplete="off"
                          placeholder="github_pat_... (never hardcoded in source)"
                          value={ghToken}
                          onChange={(e) => handleTokenChange(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low pl-8 pr-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <label className="mt-1.5 inline-flex items-center gap-2 text-xs font-semibold text-on-surface-variant cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rememberToken}
                          onChange={(e) => handleRememberToggle(e.target.checked)}
                          className="w-3.5 h-3.5 accent-[#9d3e07]"
                        />
                        <span>Remember token on this device (browser localStorage only)</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="col-span-2">
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Repository
                        </label>
                        <input
                          type="text"
                          value={ghRepo}
                          onChange={(e) => setGhRepo(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-1.5 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                          Branch
                        </label>
                        <input
                          type="text"
                          value={ghBranch}
                          onChange={(e) => setGhBranch(e.target.value)}
                          className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-1.5 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-label-sm text-[10px] uppercase text-on-surface-variant mb-1">
                        Commit Message
                      </label>
                      <input
                        type="text"
                        value={ghCommitMsg}
                        onChange={(e) => setGhCommitMsg(e.target.value)}
                        className="w-full rounded-lg border-2 border-ink-border bg-surface-container-low px-3 py-1.5 text-xs font-mono"
                      />
                    </div>

                    {publishResult && (
                      <div
                        className={`rounded-xl border-2 p-3 text-xs font-semibold ${
                          publishResult.ok
                            ? 'bg-secondary-container text-on-secondary-container border-secondary'
                            : 'bg-error-container text-on-error-container border-error'
                        }`}
                      >
                        {publishResult.text}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <button
                        type="button"
                        disabled={publishBusy}
                        onClick={handlePublishToGitHub}
                        className="tactile-pill px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md uppercase inline-flex items-center gap-1.5"
                      >
                        <CloudUpload className="w-4 h-4" />
                        <span>
                          {publishBusy
                            ? 'Publishing to GitHub…'
                            : 'Publish Content Live to GitHub'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const jsonStr = JSON.stringify(
                            buildSiteContentPayload(true),
                            null,
                            2
                          );
                          triggerTextDownload(
                            'site-content.json',
                            jsonStr,
                            'application/json;charset=utf-8'
                          );
                          notify('Downloaded site-content.json backup!');
                        }}
                        className="tactile-pill px-4 py-2.5 rounded-xl bg-topo-parchment text-on-surface font-label-md text-label-md uppercase inline-flex items-center gap-1.5"
                      >
                        <Download className="w-4 h-4 text-primary" />
                        <span>Download site-content.json Backup</span>
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
