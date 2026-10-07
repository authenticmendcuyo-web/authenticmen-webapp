'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Check, Copy, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { dataLayer, type Nugget, type NuggetPhoto, type Sermon, type Teaching } from '@/lib/data';
import { MAX_NUGGETS, nuggetsPrompt, parseNuggets, type NuggetSource } from '@/lib/nuggets/prompt';
import { FieldRow, inputCls, Pill, usePaged } from './shared';
import { cardUrl, NuggetActions } from './NuggetActions';
import { PhotoPicker } from './NuggetPhotos';

const card = 'bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5 sm:p-6';
const primaryBtn = 'inline-flex items-center justify-center gap-2 bg-gold text-stone-950 font-semibold px-4 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer';
const secondaryBtn = 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-stone-200 text-stone-600 text-sm hover:bg-stone-50 transition-colors disabled:opacity-60 cursor-pointer';

export const sermonSource = (s: Sermon): NuggetSource =>
  ({ kind: 'sermon', id: s.id, title: s.title, speaker: s.speaker, text: s.transcript ?? '', date: s.preached_on });

export const teachingSource = (t: Teaching): NuggetSource =>
  ({ kind: 'teaching', id: t.id, title: t.title, speaker: t.speaker, text: t.summary, date: t.teaching_date });

// Link to the Nuggets page with this message already chosen.
export const nuggetsHref = (kind: NuggetSource['kind'], id: string) => `/admin/nuggets?${kind}=${id}`;

// Step 3 on the sermon page: a pointer to the Nuggets page, where nuggets are
// made, edited and shared.
export function SermonNuggetsStep({ sermon, canWrite }: { sermon: Sermon; canWrite: boolean }) {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    dataLayer.listSermonNuggets(sermon.id).then((n) => setCount(n.length)).catch(() => setCount(0));
  }, [sermon.id]);

  return (
    <div className={`${card} flex flex-wrap items-center justify-between gap-4`}>
      <div>
        <p className="text-[10px] uppercase tracking-[0.18em] text-stone-400 mb-0.5">Step 3</p>
        <h3 className="font-semibold text-stone-900">Nuggets &mdash; image cards for WhatsApp</h3>
        <p className="text-xs text-stone-400 mt-0.5">
          {count === null ? 'Loading…' : count === 0 ? 'None made yet.' : `${count} of ${MAX_NUGGETS} made.`}
        </p>
      </div>
      {count !== null && (count > 0 || canWrite) && (
        <Link href={nuggetsHref('sermon', sermon.id)} className={count === 0 ? primaryBtn : secondaryBtn}>
          {count === 0 ? 'Make nuggets from this sermon' : 'Open in Nuggets'} &rarr;
        </Link>
      )}
    </div>
  );
}

// Up to MAX_NUGGETS nuggets from one message — a sermon or a teaching. Not tied
// to days: they're downloaded or shared whenever the admin chooses.
export function NuggetsPanel({ source, canWrite }: { source: NuggetSource; canWrite: boolean }) {
  const [nuggets, setNuggets] = useState<Nugget[]>([]);
  const [photos, setPhotos] = useState<NuggetPhoto[]>([]);
  const [newPhoto, setNewPhoto] = useState<string | null>(null); // photo for a first batch
  const [photoBusy, setPhotoBusy] = useState(false);
  const { rows: pageRows, pager } = usePaged(nuggets, 5);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [reply, setReply] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false); // "Add more" form open on a message that already has nuggets
  const remaining = MAX_NUGGETS - nuggets.length;
  // The message's photo: what its nuggets share (undefined if they differ).
  const shared = nuggets.length ? nuggets[0].photo_url : newPhoto;
  const messagePhoto = nuggets.every((n) => n.photo_url === shared) ? shared : undefined;

  // Use one photo on every nugget card from this message.
  async function choosePhoto(url: string | null) {
    if (!nuggets.length) return setNewPhoto(url);
    setPhotoBusy(true);
    await Promise.all(nuggets.map((n) => (n.photo_url === url ? null : dataLayer.updateNugget(n.id, { photo_url: url })))).catch(() => null);
    setPhotoBusy(false);
    await load();
  }

  async function load() {
    const [list, library] = await Promise.all([
      source.kind === 'sermon' ? dataLayer.listSermonNuggets(source.id) : dataLayer.listTeachingNuggets(source.id),
      dataLayer.listNuggetPhotos().catch(() => []),
    ]);
    setNuggets(list);
    setPhotos(library);
    setLoading(false);
  }

  useEffect(() => { load(); }, [source.kind, source.id]);

  async function copyPrompt() {
    await navigator.clipboard.writeText(
      nuggetsPrompt(source, { count: remaining, existing: nuggets.map((n) => n.quote) })
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  async function create() {
    setError('');
    let items;
    try {
      items = parseNuggets(reply, remaining);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that reply.');
      return;
    }
    setCreating(true);
    try {
      const rows = items.map((n) => ({ ...n, photo_url: messagePhoto ?? null }));
      await (source.kind === 'sermon' ? dataLayer.createSermonNuggets(source.id, rows) : dataLayer.createTeachingNuggets(source.id, rows));
      setReply('');
      setAdding(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the nuggets.');
    } finally {
      setCreating(false);
    }
  }

  const creator = (
    <div className="space-y-4">
      <div className="rounded-xl bg-stone-50 border border-stone-100 px-4 py-4 space-y-3">
        <ol className="list-decimal pl-5 space-y-1 text-sm text-stone-600">
          <li>Copy the nugget instructions with the {source.kind === 'sermon' ? 'transcript' : 'teaching'}.</li>
          <li>Open Claude, paste, and send.</li>
          <li>Copy Claude&rsquo;s whole reply and paste it below.</li>
        </ol>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={copyPrompt} className={primaryBtn}>
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied — now open Claude' : 'Copy for Claude'}
          </button>
          <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
            Open Claude <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <FieldRow label="Claude's reply" required>
        <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={8} className={inputCls} placeholder='[ {"quote": "…", "scripture": "…"}, … ]' />
      </FieldRow>
      <div className="flex flex-wrap items-end gap-3">
        <button onClick={create} disabled={creating || !reply.trim()} className={primaryBtn}>
          {creating ? 'Saving…' : nuggets.length ? 'Add nuggets' : 'Create nuggets'}
        </button>
      </div>
      <p className="text-xs text-stone-400 -mt-1">
        Up to {remaining} nuggets. Download or share any of them, whenever you like.
      </p>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );

  return (
    <div className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-stone-400 mb-0.5">{source.kind === 'sermon' ? 'Sermon' : 'Teaching'}</p>
          <h3 className="font-serif text-lg font-bold text-stone-900">{source.title}</h3>
          <p className="text-xs text-stone-400 mt-0.5">{nuggets.length} of {MAX_NUGGETS} nuggets made &middot; post any of them, on any day</p>
        </div>
      </div>

      {canWrite && !loading && (
        <div className="mb-5">
          <p className="text-sm font-medium text-stone-700 mb-1.5">Card photo</p>
          <PhotoPicker value={messagePhoto} photos={photos} onChange={choosePhoto} disabled={photoBusy} />
          <p className="text-xs text-stone-400 mt-1">
            {photoBusy ? 'Updating the cards…' : 'Every nugget card from this message uses this photo.'}
          </p>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-stone-400">Loading…</p>
      ) : nuggets.length > 0 ? (
        <div className="space-y-3">
          {pageRows.map((n) => (
            <NuggetRow key={n.id} nugget={n} number={nuggets.indexOf(n) + 1} canWrite={canWrite} onChange={load} />
          ))}
          {pager}
        </div>
      ) : !canWrite ? (
        <p className="text-sm text-stone-400">No nuggets created for this message yet.</p>
      ) : (
        creator
      )}

      {canWrite && !loading && nuggets.length > 0 && (
        remaining <= 0 ? (
          <p className="text-xs text-stone-400 mt-4">This message has the maximum of {MAX_NUGGETS} nuggets. Delete one to add another.</p>
        ) : adding ? (
          <div className="mt-6 pt-6 border-t border-stone-100">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-stone-900">Add up to {remaining} more</p>
              <button onClick={() => setAdding(false)} className="text-xs text-stone-400 hover:text-stone-700 cursor-pointer">Cancel</button>
            </div>
            {creator}
          </div>
        ) : (
          <button
            onClick={() => {
              setReply('');
              setError('');
              setAdding(true);
            }}
            className={`${secondaryBtn} mt-4`}
          >
            <Plus className="w-4 h-4" /> Add more nuggets ({remaining} left)
          </button>
        )
      )}
    </div>
  );
}

function NuggetRow({ nugget, number, canWrite, onChange }: { nugget: Nugget; number: number; canWrite: boolean; onChange: () => void }) {
  const [quote, setQuote] = useState(nugget.quote);
  const [scripture, setScripture] = useState(nugget.scripture ?? '');
  const [busy, setBusy] = useState(false);
  const dirty = quote.trim() !== nugget.quote || (scripture.trim() || null) !== nugget.scripture;

  async function save() {
    if (!quote.trim()) return;
    setBusy(true);
    await dataLayer.updateNugget(nugget.id, { quote: quote.trim(), scripture: scripture.trim() || null }).catch(() => null);
    setBusy(false);
    onChange();
  }

  async function remove() {
    if (!window.confirm('Delete this nugget?')) return;
    setBusy(true);
    await dataLayer.deleteNugget(nugget.id).catch(() => null);
    onChange();
  }

  return (
    <div className="flex flex-col sm:flex-row gap-4 rounded-xl border border-stone-100 p-3">
      <a href={cardUrl(nugget)} target="_blank" rel="noopener noreferrer" className="shrink-0 w-full sm:w-64">
        {/* eslint-disable-next-line @next/next/no-img-element -- generated PNG, not a static asset */}
        <img src={cardUrl(nugget)} alt={nugget.quote} loading="lazy" className="w-full aspect-[4/5] rounded-lg bg-stone-900 object-cover" />
      </a>
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold text-stone-500">Nugget {number}</p>
          {nugget.shared_at && <Pill className="bg-emerald-50 text-emerald-700">Shared</Pill>}
        </div>
        {canWrite ? (
          <>
            <textarea value={quote} onChange={(e) => setQuote(e.target.value)} rows={3} className={inputCls} />
            <p className={`text-xs ${quote.trim().split(/\s+/).length > 30 ? 'text-amber-700' : 'text-stone-400'}`}>
              {quote.trim().split(/\s+/).filter(Boolean).length} words &middot; under 25 reads best on the card
            </p>
            <input type="text" value={scripture} onChange={(e) => setScripture(e.target.value)} className={inputCls} placeholder="Scripture (optional)" />
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {dirty ? (
                <button onClick={save} disabled={busy} className={primaryBtn}>{busy ? 'Saving…' : 'Save & update card'}</button>
              ) : (
                <NuggetActions nuggets={[nugget]} onShared={onChange} />
              )}
              <button onClick={remove} disabled={busy} className="ml-auto inline-flex items-center gap-1 text-xs text-stone-300 hover:text-red-500 transition-colors cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-stone-800">&ldquo;{nugget.quote}&rdquo;</p>
            {nugget.scripture && <p className="text-xs text-stone-400">{nugget.scripture}</p>}
          </>
        )}
      </div>
    </div>
  );
}
