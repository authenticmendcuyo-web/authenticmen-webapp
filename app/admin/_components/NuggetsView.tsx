'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Check, Copy, Download, MessageSquareQuote, Share2 } from 'lucide-react';
import { dataLayer, type Nugget, type NuggetPhoto, type Role } from '@/lib/data';
import { addDays, nuggetCaption, shortDate, todayIso, weekdayName } from '@/lib/nuggets/prompt';
import { Pill, usePaged } from './shared';
import { PhotoLibrary } from './NuggetPhotos';

// ── Shared helpers (also used by the sermon page's nugget panel) ────────────────

// Changes whenever the card's content does, so the <img> never shows a stale card.
export function cardUrl(n: Nugget) {
  const key = `${n.quote}|${n.scripture ?? ''}|${n.speaker ?? ''}|${n.sermon_title ?? ''}|${n.photo_url ?? ''}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  return `/api/nuggets/${n.id}/card?v=${(hash >>> 0).toString(36)}`;
}

async function cardFile(n: Nugget) {
  const res = await fetch(cardUrl(n));
  if (!res.ok) throw new Error('Could not load the card image.');
  const blob = await res.blob();
  return new File([blob], `authentic-men-${weekdayName(n.share_on).toLowerCase()}-nugget.png`, { type: 'image/png' });
}

function saveFile(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function NuggetActions({ nugget, onShared }: { nugget: Nugget; onShared?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const caption = () => nuggetCaption(nugget, window.location.origin);

  // Preload the image: iPhones only open the share sheet if it's called right
  // away from the tap, not after waiting on a download.
  const file = useRef<File | null>(null);
  const url = cardUrl(nugget);
  useEffect(() => {
    file.current = null;
    cardFile(nugget).then((f) => { file.current = f; }).catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- url changes whenever the card does
  }, [url]);

  async function markShared() {
    await dataLayer.markNuggetShared(nugget.id).catch(() => null);
    onShared?.();
  }

  // On a phone this opens the share sheet → WhatsApp → pick the group. The
  // caption is copied too, because some apps drop shared text alongside images.
  async function share() {
    setBusy(true);
    setError('');
    try {
      const card = file.current ?? await cardFile(nugget);
      navigator.clipboard.writeText(caption()).catch(() => null);
      if (navigator.canShare?.({ files: [card] })) {
        await navigator.share({ files: [card], text: caption() });
      } else {
        saveFile(card);
      }
      await markShared();
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setError(err instanceof Error ? err.message : 'Could not share the card.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    setBusy(true);
    setError('');
    try {
      saveFile(file.current ?? await cardFile(nugget));
      await markShared();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not download the card.');
    } finally {
      setBusy(false);
    }
  }

  async function copyCaption() {
    await navigator.clipboard.writeText(caption());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const btn = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer';
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button onClick={share} disabled={busy} className={`${btn} bg-gold text-stone-950`}>
          <Share2 className="w-3.5 h-3.5" /> Share
        </button>
        <button onClick={download} disabled={busy} className={`${btn} border border-stone-200 text-stone-600 hover:bg-stone-50`}>
          <Download className="w-3.5 h-3.5" /> Download
        </button>
        <button onClick={copyCaption} className={`${btn} border border-stone-200 text-stone-600 hover:bg-stone-50`}>
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy caption'}
        </button>
      </div>
      {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
    </div>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────────

export function NuggetsView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';
  const [nuggets, setNuggets] = useState<Nugget[]>([]);
  const [photos, setPhotos] = useState<NuggetPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const today = todayIso();

  async function load() {
    // Last week too, in case a day was missed
    const [list, library] = await Promise.all([
      dataLayer.listNuggets(addDays(today, -7)),
      dataLayer.listNuggetPhotos().catch(() => []),
    ]);
    setNuggets(list);
    setPhotos(library);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const todays = nuggets.filter((n) => n.share_on === today);
  const upcoming = nuggets.filter((n) => n.share_on > today);
  const recent = nuggets.filter((n) => n.share_on < today).reverse();
  const upcomingPage = usePaged(upcoming, 5);
  const recentPage = usePaged(recent, 5);

  if (loading) return <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>;

  const library = <PhotoLibrary photos={photos} canWrite={canWrite} onChange={load} />;

  if (nuggets.length === 0) {
    return (
      <div className="space-y-8">
      <div className="text-center py-16 text-stone-400">
        <MessageSquareQuote className="w-8 h-8 mx-auto mb-3 text-stone-300" />
        <p className="text-sm">No nuggets scheduled.</p>
        <p className="text-xs mt-1">
          Create a week of nuggets from a sermon: <Link href="/admin/sermons" className="text-gold-dark font-medium">Sermons</Link> &rarr;
          open a sermon &rarr; Weekday nuggets.
        </p>
      </div>
      {library}
      </div>
    );
  }

  const row = (n: Nugget, big = false) => (
    <div key={n.id} className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-4 flex flex-col sm:flex-row gap-5">
      <a href={cardUrl(n)} target="_blank" rel="noopener noreferrer" className={`shrink-0 ${big ? 'w-full sm:w-96' : 'w-40 sm:w-56'}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- generated PNG, not a static asset */}
        <img src={cardUrl(n)} alt={n.quote} loading="lazy" className="w-full aspect-[4/5] rounded-lg bg-stone-900 object-cover" />
      </a>
      <div className="min-w-0 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-1.5">
          <p className="text-xs font-semibold text-stone-500">{shortDate(n.share_on)}</p>
          {n.shared_at && <Pill className="bg-emerald-50 text-emerald-700">Shared</Pill>}
        </div>
        <p className={`text-stone-900 leading-snug ${big ? 'text-lg font-serif font-bold' : 'text-sm font-medium line-clamp-3'}`}>
          &ldquo;{n.quote}&rdquo;
        </p>
        <p className="text-xs text-stone-400 mt-1">{[n.scripture, n.sermon_title].filter(Boolean).join(' · ')}</p>
        {canWrite && <div className="mt-auto pt-3"><NuggetActions nugget={n} onShared={load} /></div>}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <p className="text-sm text-stone-400">
        On your phone, tap <span className="font-semibold text-stone-600">Share</span> &rarr; WhatsApp &rarr; the group. The caption is
        copied at the same time, so you can paste it if WhatsApp doesn&rsquo;t include it.
      </p>

      <section>
        <h2 className="text-xs uppercase tracking-[0.18em] text-stone-400 mb-3">Today</h2>
        {todays.length ? <div className="space-y-3">{todays.map((n) => row(n, true))}</div>
          : <p className="text-sm text-stone-400">Nothing scheduled for today.</p>}
      </section>

      {upcoming.length > 0 && (
        <section>
          <h2 className="text-xs uppercase tracking-[0.18em] text-stone-400 mb-3">Coming up</h2>
          <div className="space-y-3">{upcomingPage.rows.map((n) => row(n))}{upcomingPage.pager}</div>
        </section>
      )}

      {recent.length > 0 && (
        <section>
          <h2 className="text-xs uppercase tracking-[0.18em] text-stone-400 mb-3">Past week</h2>
          <div className="space-y-3">{recentPage.rows.map((n) => row(n))}{recentPage.pager}</div>
        </section>
      )}
      {library}
    </div>
  );
}
