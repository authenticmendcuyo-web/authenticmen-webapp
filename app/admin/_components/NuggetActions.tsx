'use client';

import { useState, useEffect, useRef } from 'react';
import { Check, Copy, Download, Share2 } from 'lucide-react';
import { dataLayer, type Nugget, type NuggetDesign } from '@/lib/data';
import { nuggetCaption } from '@/lib/nuggets/prompt';

// ── Nugget card helpers, shared by the Nuggets page and the nuggets panel ──────

// Changes whenever the card's content does, so the <img> never shows a stale card.
export function cardUrl(n: Nugget) {
  const key = `${n.quote}|${n.scripture ?? ''}|${n.speaker ?? ''}|${n.sermon_title ?? ''}|${n.photo_url ?? ''}|${n.design ?? 'dark'}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  return `/api/nuggets/${n.id}/card?v=${(hash >>> 0).toString(36)}`;
}

async function cardFile(n: Nugget) {
  const res = await fetch(cardUrl(n));
  if (!res.ok) throw new Error('Could not load the card image.');
  const blob = await res.blob();
  const words = n.quote.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 5).join('-');
  return new File([blob], `authentic-men-nugget-${words || n.id.slice(0, 8)}.png`, { type: 'image/png' });
}

// Saves every card, a moment apart so the browser doesn't drop any.
export async function downloadCards(nuggets: Nugget[]) {
  const files = await Promise.all(nuggets.map(cardFile));
  for (const f of files) {
    saveFile(f);
    await new Promise((r) => setTimeout(r, 250));
  }
}

function saveFile(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Share / download / caption for one post — a single card, or a few sent together.
export function NuggetActions({ nuggets, onShared }: { nuggets: Nugget[]; onShared?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const caption = () => nuggetCaption(nuggets, window.location.origin);
  const plural = nuggets.length > 1;

  // Preload the images: iPhones only open the share sheet if it's called right
  // away from the tap, not after waiting on downloads.
  const files = useRef<File[] | null>(null);
  const key = nuggets.map(cardUrl).join(',');
  useEffect(() => {
    files.current = null;
    Promise.all(nuggets.map(cardFile)).then((f) => { files.current = f; }).catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key changes whenever any card does
  }, [key]);

  async function markShared() {
    await Promise.all(nuggets.map((n) => dataLayer.markNuggetShared(n.id).catch(() => null)));
    onShared?.();
  }

  // On a phone this opens the share sheet → WhatsApp → pick the group, with all
  // the chosen cards at once. The caption is copied too, because some apps drop
  // shared text alongside images.
  async function share() {
    setBusy(true);
    setError('');
    try {
      const cards = files.current ?? await Promise.all(nuggets.map(cardFile));
      navigator.clipboard.writeText(caption()).catch(() => null);
      if (navigator.canShare?.({ files: cards })) {
        await navigator.share({ files: cards, text: caption() });
      } else {
        cards.forEach(saveFile);
      }
      await markShared();
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setError(err instanceof Error ? err.message : 'Could not share the cards.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    setBusy(true);
    setError('');
    try {
      // Downloading isn't posting — only Share (or "Mark as posted") marks a
      // nugget shared, which is what shows it on the public teaching page.
      (files.current ?? await Promise.all(nuggets.map(cardFile))).forEach(saveFile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not download the cards.');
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
          <Share2 className="w-3.5 h-3.5" /> {plural ? `Share all ${nuggets.length}` : 'Share'}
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

// Dark / Light switch for a card's design; saves straight away.
export function DesignToggle({ nugget, onSaved }: { nugget: Nugget; onSaved: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const value: NuggetDesign = nugget.design ?? 'dark'; // rows from before designs existed

  async function choose(design: NuggetDesign) {
    if (design === value) return;
    setBusy(true);
    setError('');
    try {
      await dataLayer.updateNugget(nugget.id, { design });
      onSaved();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String((err as { message?: string })?.message ?? '');
      setError(/design/i.test(msg)
        ? 'Card designs need a database update — run supabase/migration_nugget_designs.sql.'
        : 'Could not change the design. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div role="radiogroup" aria-label="Card design" className="inline-flex rounded-lg border border-stone-200 p-0.5">
        {(['dark', 'light'] as const).map((d) => (
          <button
            key={d}
            role="radio"
            aria-checked={value === d}
            disabled={busy}
            onClick={() => choose(d)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors disabled:opacity-60 cursor-pointer ${
              value === d ? 'bg-stone-900 text-white' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <span className={`w-2.5 h-2.5 rounded-full border ${d === 'dark' ? 'bg-[#0a0f2e] border-[#0a0f2e]' : 'bg-[#fbfaf7] border-stone-300'}`} />
            {d === 'dark' ? 'Dark' : 'Light'}
          </button>
        ))}
      </div>
      {error && <p className="text-xs text-red-600 mt-1.5">{error}</p>}
    </div>
  );
}
