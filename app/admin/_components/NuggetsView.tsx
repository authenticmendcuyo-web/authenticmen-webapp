'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BookOpen, Check, Download, ImageIcon, Library, MessageSquareQuote, Mic, Pencil, Plus, Search } from 'lucide-react';
import { dataLayer, type Nugget, type NuggetPhoto, type Role, type Sermon, type Teaching } from '@/lib/data';
import { MAX_NUGGETS, shortDate, type NuggetSource } from '@/lib/nuggets/prompt';
import { inputCls, Pill, usePaged } from './shared';
import { PhotoLibrary } from './NuggetPhotos';
import { cardUrl, DesignToggle, downloadCards, NuggetActions } from './NuggetActions';
import { NuggetsPanel, sermonSource, teachingSource } from './NuggetsPanel';

type Tab = 'library' | 'create' | 'photos';
type Filter = 'all' | 'unshared' | 'shared';
type SourceRef = { kind: NuggetSource['kind']; id: string };
type Group = { key: string; source: SourceRef | null; title: string; speaker: string | null; teachingId: string | null; items: Nugget[] };

const panel = 'bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40';

// Nuggets grouped by the message they came from, newest message first.
function byMessage(nuggets: Nugget[]): Group[] {
  const groups = new Map<string, Group>();
  for (const n of nuggets) {
    const key = n.sermon_id ? `s-${n.sermon_id}` : n.teaching_id ? `t-${n.teaching_id}` : `n-${n.id}`;
    const source: SourceRef | null = n.sermon_id ? { kind: 'sermon', id: n.sermon_id } : n.teaching_id ? { kind: 'teaching', id: n.teaching_id } : null;
    const g = groups.get(key) ?? { key, source, title: n.sermon_title ?? 'Untitled message', speaker: n.speaker, teachingId: n.teaching_id ?? null, items: [] };
    g.items.push(n);
    groups.set(key, g);
  }
  // listNuggets is newest first; show each message's nuggets in the order they were made.
  return [...groups.values()].map((g) => ({ ...g, items: g.items.reverse() }));
}

// ── Page ────────────────────────────────────────────────────────────────────────

export function NuggetsView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';
  const router = useRouter();
  const params = useSearchParams();
  // ?sermon=<id> or ?teaching=<id> (from the sermon page) opens that message's nuggets.
  const linked: SourceRef | null = !canWrite ? null
    : params.get('sermon') ? { kind: 'sermon', id: params.get('sermon')! }
    : params.get('teaching') ? { kind: 'teaching', id: params.get('teaching')! }
    : null;
  const [tab, setTab] = useState<Tab>(linked ? 'create' : 'library');
  const [editing, setEditing] = useState<SourceRef | null>(linked);

  function pick(ref: SourceRef | null) {
    setEditing(ref);
    if (!ref) {
      if (linked) router.replace('/admin/nuggets');
      load();
    }
  }
  const [nuggets, setNuggets] = useState<Nugget[]>([]);
  const [photos, setPhotos] = useState<NuggetPhoto[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const [list, library] = await Promise.all([
      dataLayer.listNuggets(),
      dataLayer.listNuggetPhotos().catch(() => []),
    ]);
    setNuggets(list);
    setPhotos(library);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const tabs: { id: Tab; label: string; icon: typeof Library }[] = [
    { id: 'library', label: 'All nuggets', icon: Library },
    ...(canWrite ? [{ id: 'create' as const, label: 'Create nuggets', icon: Plus }] : []),
    { id: 'photos', label: 'Card photos', icon: ImageIcon },
  ];

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Nuggets" className="inline-flex flex-wrap gap-1 rounded-xl bg-stone-100 p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => { setTab(id); if (id === 'create') pick(null); }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              tab === id ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : tab === 'library' ? (
        <NuggetLibrary nuggets={nuggets} canWrite={canWrite} onChange={load} onCreate={() => setTab('create')} onEdit={(ref) => { setEditing(ref); setTab('create'); }} />
      ) : tab === 'create' ? (
        <CreateNuggets canWrite={canWrite} picked={editing} onPick={pick} />
      ) : (
        <PhotoLibrary photos={photos} canWrite={canWrite} onChange={load} />
      )}
    </div>
  );
}

// ── Library: every nugget, by message; pick any to share or download ────────────

function NuggetLibrary({ nuggets, canWrite, onChange, onCreate, onEdit }: {
  nuggets: Nugget[]; canWrite: boolean; onChange: () => void; onCreate: () => void; onEdit: (ref: SourceRef) => void;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<string[]>([]);

  const groups = useMemo(() => byMessage(nuggets)
    .map((g) => ({ ...g, items: g.items.filter((n) => filter === 'all' || (filter === 'shared') === !!n.shared_at) }))
    .filter((g) => g.items.length > 0), [nuggets, filter]);
  const { rows, pager } = usePaged(groups, 4);
  const picked = nuggets.filter((n) => selected.includes(n.id));

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const counts = { all: nuggets.length, unshared: nuggets.filter((n) => !n.shared_at).length, shared: nuggets.filter((n) => n.shared_at).length };

  if (nuggets.length === 0) {
    return (
      <div className={`${panel} text-center py-16 px-6`}>
        <MessageSquareQuote className="w-8 h-8 mx-auto mb-3 text-stone-300" />
        <p className="text-sm font-medium text-stone-700">No nuggets yet.</p>
        <p className="text-xs text-stone-400 mt-1">Make up to {MAX_NUGGETS} from a teaching or a sermon.</p>
        {canWrite && (
          <button onClick={onCreate} className="mt-5 inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-stone-950 font-semibold px-4 py-2.5 rounded-lg text-sm transition-colors cursor-pointer">
            <Plus className="w-4 h-4" /> Create nuggets
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {([['all', 'All'], ['unshared', 'Not shared yet'], ['shared', 'Shared']] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                filter === id ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-200 text-stone-500 hover:bg-stone-50'
              }`}
            >
              {label} <span className="opacity-60">{counts[id]}</span>
            </button>
          ))}
        </div>
        {canWrite && (
          <p className="text-xs text-stone-400">Tick cards to share a few together, or use the buttons on any card.</p>
        )}
      </div>

      {/* Selection bar */}
      {canWrite && picked.length > 0 && (
        <div className="sticky top-2 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-stone-900 px-4 py-3 shadow-lg">
          <p className="text-sm text-white">
            {picked.length} selected
            <button onClick={() => setSelected([])} className="ml-3 text-xs text-white/60 hover:text-white underline cursor-pointer">Clear</button>
          </p>
          <NuggetActions nuggets={picked} onShared={() => { setSelected([]); onChange(); }} />
        </div>
      )}

      {groups.length === 0 ? (
        <p className={`${panel} px-5 py-6 text-sm text-stone-400`}>Nothing here.</p>
      ) : (
        rows.map((g) => (
          <section key={g.key} className={`${panel} p-4 sm:p-6`}>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div className="min-w-0">
                <h3 className="font-serif text-lg font-bold text-stone-900 truncate">{g.title}</h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  {[g.speaker, `${g.items.length} ${g.items.length === 1 ? 'nugget' : 'nuggets'}`].filter(Boolean).join(' · ')}
                  {!g.teachingId && <span title="The caption links to the resource center until this message is published as a teaching."> · not published yet</span>}
                </p>
              </div>
              {canWrite && (
                <div className="flex flex-wrap gap-2">
                  {g.source && (
                    <button
                      onClick={() => onEdit(g.source!)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  )}
                  <DownloadAll nuggets={g.items} />
                </div>
              )}
            </div>
            <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {g.items.map((n) => (
                <NuggetCard key={n.id} n={n} canWrite={canWrite} selected={selected.includes(n.id)} onToggle={() => toggle(n.id)} onChange={onChange} />
              ))}
            </div>
          </section>
        ))
      )}
      {pager}
    </div>
  );
}

function NuggetCard({ n, canWrite, selected, onToggle, onChange }: {
  n: Nugget; canWrite: boolean; selected: boolean; onToggle: () => void; onChange: () => void;
}) {
  return (
    <div className="min-w-0 flex flex-col">
      <div className={`relative rounded-lg ${selected ? 'ring-2 ring-gold ring-offset-2' : ''}`}>
        <a href={cardUrl(n)} target="_blank" rel="noopener noreferrer" className="block">
          {/* eslint-disable-next-line @next/next/no-img-element -- generated PNG, not a static asset */}
          <img src={cardUrl(n)} alt={n.quote} loading="lazy" className="w-full aspect-[4/5] rounded-lg bg-stone-900 object-cover" />
        </a>
        {canWrite && (
          <button
            onClick={onToggle}
            aria-pressed={selected}
            aria-label={selected ? 'Unselect this nugget' : 'Select this nugget'}
            className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors cursor-pointer ${
              selected ? 'bg-gold border-gold text-stone-950' : 'bg-black/30 border-white/80 text-transparent hover:bg-black/50'
            }`}
          >
            <Check className="w-4 h-4" />
          </button>
        )}
        {n.shared_at && <Pill className="absolute top-2 left-2 bg-emerald-50 text-emerald-700">Shared</Pill>}
      </div>
      <p className="text-sm text-stone-800 leading-snug mt-3 line-clamp-2">&ldquo;{n.quote}&rdquo;</p>
      {n.scripture && <p className="text-xs text-stone-400 mt-0.5">{n.scripture}</p>}
      {canWrite && (
        <div className="mt-3">
          <DesignToggle nugget={n} onSaved={onChange} />
        </div>
      )}
      {canWrite && <div className="mt-3"><NuggetActions nuggets={[n]} onShared={onChange} /></div>}
      {canWrite && !n.shared_at && (
        <button
          onClick={() => dataLayer.markNuggetShared(n.id).then(onChange).catch(() => null)}
          className="self-start mt-2 text-xs text-stone-400 hover:text-stone-700 underline-offset-2 hover:underline cursor-pointer"
        >
          Posted it from a download? Mark as posted
        </button>
      )}
    </div>
  );
}

function DownloadAll({ nuggets }: { nuggets: Nugget[] }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      onClick={async () => { setBusy(true); await downloadCards(nuggets).catch(() => null); setBusy(false); }}
      disabled={busy}
      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors disabled:opacity-60 cursor-pointer"
    >
      <Download className="w-3.5 h-3.5" /> {busy ? 'Downloading…' : `Download all ${nuggets.length}`}
    </button>
  );
}

// ── Create: pick a teaching or a sermon, then the usual nuggets panel ───────────

function CreateNuggets({ canWrite, picked: ref, onPick }: { canWrite: boolean; picked: SourceRef | null; onPick: (ref: SourceRef | null) => void }) {
  const [kind, setKind] = useState<NuggetSource['kind']>('teaching');
  const [teachings, setTeachings] = useState<Teaching[]>([]);
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [query, setQuery] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      dataLayer.listTeachings().then(setTeachings).catch(() => null),
      dataLayer.listSermons().then(setSermons).catch(() => null),
    ]).then(() => setLoaded(true));
  }, []);

  // Only messages with text to draw from: a teaching's summary, a sermon's transcript.
  const sources = useMemo(() => {
    const all = kind === 'teaching'
      ? teachings.filter((t) => t.summary.trim()).map(teachingSource)
      : sermons.filter((s) => s.status === 'transcribed' && s.transcript).map(sermonSource);
    const q = query.trim().toLowerCase();
    return all
      .filter((s) => !q || s.title.toLowerCase().includes(q) || s.speaker?.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [kind, teachings, sermons, query]);
  const { rows, pager } = usePaged(sources, 8);

  const picked = ref && (ref.kind === 'sermon'
    ? sermons.filter((s) => s.id === ref.id).map(sermonSource)[0]
    : teachings.filter((t) => t.id === ref.id).map(teachingSource)[0]);

  if (ref && !loaded) return <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>;
  if (picked) {
    return (
      <div className="space-y-4">
        <button onClick={() => onPick(null)} className="text-sm text-stone-500 hover:text-stone-900 transition-colors cursor-pointer">
          &larr; Back to all messages
        </button>
        <NuggetsPanel source={picked} canWrite={canWrite} />
      </div>
    );
  }

  return (
    <div className={`${panel} p-5 sm:p-6 space-y-5`}>
      <div>
        <h3 className="font-semibold text-stone-900">Which message are the nuggets from?</h3>
        <p className="text-sm text-stone-400 mt-0.5">Teachings use their written summary; sermons use the transcript.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <KindButton active={kind === 'teaching'} onClick={() => { setKind('teaching'); setQuery(''); }} label="Teachings" icon={BookOpen} />
        <KindButton active={kind === 'sermon'} onClick={() => { setKind('sermon'); setQuery(''); }} label="Sermons" icon={Mic} />
        <div className="relative flex-1 min-w-[12rem]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title or speaker…" className={`${inputCls} pl-9`} />
        </div>
      </div>

      {sources.length === 0 ? (
        <p className="text-sm text-stone-400 py-6 text-center">
          {query ? 'No matches.' : kind === 'teaching' ? 'No teachings with a summary yet.' : 'No transcribed sermons yet.'}
        </p>
      ) : (
        <>
          <ul className="divide-y divide-stone-100 rounded-xl border border-stone-100">
            {rows.map((s) => (
              <li key={`${s.kind}-${s.id}`}>
                <button onClick={() => onPick({ kind: s.kind, id: s.id })} className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-stone-50 transition-colors cursor-pointer">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-stone-900 truncate">{s.title}</p>
                    <p className="text-xs text-stone-400">{[shortDate(s.date), s.speaker].filter(Boolean).join(' · ')}</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-gold-dark">Make nuggets &rarr;</span>
                </button>
              </li>
            ))}
          </ul>
          {pager}
        </>
      )}
    </div>
  );
}

function KindButton({ active, onClick, label, icon: Icon }: { active: boolean; onClick: () => void; label: string; icon: typeof Mic }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
        active ? 'border-gold bg-amber-50 text-stone-900' : 'border-stone-200 text-stone-500 hover:bg-stone-50'
      }`}
    >
      <Icon className="w-4 h-4" /> {label}
    </button>
  );
}
