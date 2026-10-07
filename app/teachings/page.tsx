'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, X } from 'lucide-react';
import { dataLayer, type PublicNugget, type Teaching } from '@/lib/data';
import { formatTeachingDate, readMinutes, teachingExcerpt } from '@/lib/teachings';
import { stripMarkdown } from '@/lib/markdown';
import SiteHeader from '../_components/SiteHeader';
import SiteFooter from '../_components/SiteFooter';
import PageHero from '../_components/PageHero';
import Reveal from '../_components/Reveal';

const ALL = 'All';
const PAGE_SIZE = 8;

function parseDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const monthLabel = (iso: string) => parseDate(iso).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });

const Arrow = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
  </svg>
);

export default function TeachingsPage() {
  const [teachings, setTeachings] = useState<Teaching[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [series, setSeries] = useState(ALL);
  const [page, setPage] = useState(1);
  const archiveRef = useRef<HTMLElement>(null);

  useEffect(() => {
    dataLayer.listTeachings().then(setTeachings).finally(() => setLoading(false));
  }, []);

  const [latest, ...rest] = teachings;

  // Series names, most recent first, for the filter chips.
  const seriesNames = useMemo(
    () => [...new Set(teachings.map((t) => t.series).filter((s): s is string => !!s))],
    [teachings]
  );

  // Search and series filter apply to the archive below the spotlight.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rest.filter((t) => {
      if (series !== ALL && t.series !== series) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        (t.speaker ?? '').toLowerCase().includes(q) ||
        stripMarkdown(t.summary).toLowerCase().includes(q)
      );
    });
  }, [rest, query, series]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);

  // This page of the archive, grouped by month (teachings already come newest first).
  const months = useMemo(() => {
    const groups: { label: string; items: Teaching[] }[] = [];
    for (const t of filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)) {
      const label = monthLabel(t.teaching_date);
      const g = groups[groups.length - 1];
      if (g?.label === label) g.items.push(t);
      else groups.push({ label, items: [t] });
    }
    return groups;
  }, [filtered, safePage]);

  // A new search or filter starts from page 1.
  const search = (value: string) => { setQuery(value); setPage(1); };
  const pickSeries = (name: string) => { setSeries(name); setPage(1); };
  const clearFilters = () => { setQuery(''); setSeries(ALL); setPage(1); };
  const goTo = (n: number) => {
    setPage(n);
    archiveRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filtering = query.trim() !== '' || series !== ALL;

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-gray-900 antialiased">
      <SiteHeader />

      <main className="flex-1">
        <PageHero
          eyebrow="Message highlights"
          title="Resource center."
          subtitle="Every Sunday message and forum teaching, written up for every brother — whether you were there or not."
          image="/authenticmen16.jpg"
          imageAlt="Pastor Emeka teaching the Authentic Men"
        />

        <div className="px-6 max-w-6xl mx-auto">
          {loading ? (
            <div className="py-16 space-y-6">
              <div className="h-80 rounded-3xl bg-stone-200/60 animate-pulse" />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 rounded-2xl bg-stone-200/40 animate-pulse" />
              ))}
            </div>
          ) : teachings.length === 0 ? (
            <p className="text-center text-stone-500 text-sm py-24">No teachings posted yet — check back soon.</p>
          ) : (
            <>
              <Reveal className="-mt-10 sm:-mt-14 relative z-10">
                <Spotlight teaching={latest} />
              </Reveal>

              {rest.length > 0 && (
                <section ref={archiveRef} className="py-16 md:py-20 scroll-mt-20">
                  {/* Archive header: title, search, series filters */}
                  <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-6">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-dark mb-2">The archive</p>
                      <h2 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight">All recaps</h2>
                    </div>
                    <label className="relative block md:w-80">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => search(e.target.value)}
                        placeholder="Search titles and messages"
                        className="w-full rounded-full border border-stone-200 bg-white pl-11 pr-10 py-3 text-base sm:text-sm text-stone-800 placeholder:text-stone-400 shadow-[0_1px_2px_rgba(28,25,23,0.04)] focus:outline-none focus:border-gold focus:ring-4 focus:ring-gold/10 transition"
                      />
                      {query && (
                        <button
                          onClick={() => search('')}
                          aria-label="Clear search"
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </label>
                  </div>

                  {seriesNames.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-6 px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {[ALL, ...seriesNames].map((name) => (
                        <button
                          key={name}
                          onClick={() => pickSeries(name)}
                          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            series === name
                              ? 'bg-[#0a0f2e] text-white'
                              : 'bg-white text-stone-500 border border-stone-200 hover:border-stone-300 hover:text-stone-800'
                          }`}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  )}

                  {months.length === 0 ? (
                    <div className="text-center py-20">
                      <p className="text-stone-500 text-sm">No recaps match{query ? ` “${query}”` : ''}.</p>
                      <button
                        onClick={clearFilters}
                        className="mt-3 text-sm font-semibold text-dc hover:text-dc-dark cursor-pointer"
                      >
                        Clear filters
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-12 mt-8">
                      {months.map((m) => (
                        <div key={m.label}>
                          <div className="flex items-center gap-4 mb-2">
                            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-stone-400 shrink-0">{m.label}</h3>
                            <div className="h-px flex-1 bg-stone-200" />
                            <span className="text-xs text-stone-400 shrink-0">
                              {m.items.length} {m.items.length === 1 ? 'recap' : 'recaps'}
                            </span>
                          </div>
                          <ul>
                            {m.items.map((t) => (
                              <li key={t.id}>
                                <ArchiveRow teaching={t} />
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}

                  {pageCount > 1 && <Pager page={safePage} pageCount={pageCount} onChange={goTo} />}

                  {filtering && months.length > 0 && (
                    <p className="text-xs text-stone-400 mt-10">
                      Showing {filtered.length} of {rest.length}.{' '}
                      <button onClick={clearFilters} className="font-semibold text-dc cursor-pointer">
                        Show all
                      </button>
                    </p>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

// ── Latest message: a navy spotlight, with its shared nugget cards alongside —
// or, before any are shared, Pastor Emeka on his messages ─────────────────────

function Spotlight({ teaching: t }: { teaching: Teaching }) {
  const [nuggets, setNuggets] = useState<PublicNugget[]>([]);

  useEffect(() => {
    dataLayer.getTeachingNuggets(t.id).then((r) => setNuggets(r.nuggets.slice(-2))).catch(() => null);
  }, [t.id]);

  const showPastor = !nuggets.length && !!t.speaker && /emeka/i.test(t.speaker);
  const twoCol = nuggets.length > 0 || showPastor;

  return (
    <Link
      href={`/teachings/${t.id}`}
      className="group relative block overflow-hidden rounded-3xl bg-[#0a0f2e] shadow-2xl shadow-[#0a0f2e]/25 ring-1 ring-white/10"
    >
      <div
        className="absolute inset-0 opacity-[0.25] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 20% 30%, black 30%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 20% 30%, black 30%, transparent 85%)',
        }}
      />
      <div className="absolute -bottom-24 -right-16 w-96 h-96 rounded-full bg-gold/15 blur-3xl pointer-events-none" />

      <div className={`relative grid gap-10 p-8 sm:p-12 ${twoCol ? 'lg:grid-cols-[1.25fr_1fr] lg:items-center' : ''}`}>
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-gold/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gold">
              <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" /> Latest message
            </span>
            <span className="text-xs font-semibold text-white/45">
              {formatTeachingDate(t.teaching_date)}
              {t.speaker && <> &middot; {t.speaker}</>} &middot; {readMinutes(t.summary)} min read
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white leading-[1.08] tracking-tight">
            {t.title}
          </h2>
          <p className="mt-5 text-[15px] sm:text-base text-white/60 leading-relaxed line-clamp-4">{teachingExcerpt(t.summary, 360)}</p>
          <span className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-semibold text-stone-950 transition-colors group-hover:bg-gold-dark">
            Read the highlights
            <Arrow className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>

        {showPastor && (
          // Standing on the card's bottom edge, lit from behind
          <div className="relative hidden lg:flex self-stretch items-end justify-center -mb-12">
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-dc-light/30 blur-3xl" />
            <Image src="/nuggets/pastor-emeka-blue.png" alt="Pastor Emeka" width={535} height={729} sizes="320px" className="relative w-72 xl:w-80 h-auto" />
          </div>
        )}

        {nuggets.length > 0 && (
          // The message's latest shared nugget cards, fanned out
          <div className="relative hidden sm:flex justify-center lg:justify-end h-80 lg:h-96">
            {nuggets.map((n, i) => {
              const back = nuggets.length > 1 && i === 0;
              return (
                <div
                  key={n.id}
                  className={`absolute w-56 lg:w-64 rounded-2xl overflow-hidden ring-1 ring-white/15 shadow-2xl shadow-black/50 transition-transform duration-500 ${
                    back
                      ? 'right-24 lg:right-32 top-4 -rotate-6 group-hover:-rotate-9 opacity-80'
                      : 'right-4 lg:right-2 top-0 rotate-3 group-hover:rotate-6'
                  }`}
                >
                  <Image src={`/api/nuggets/${n.id}/card`} alt={n.quote} width={1080} height={1350} sizes="256px" className="w-full h-auto" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Link>
  );
}

// ── One recap in the archive list ──────────────────────────────────────────────

function ArchiveRow({ teaching: t }: { teaching: Teaching }) {
  const date = parseDate(t.teaching_date);
  return (
    <Link
      href={`/teachings/${t.id}`}
      className="group grid grid-cols-[3.5rem_1fr] sm:grid-cols-[5rem_1fr_auto] gap-x-5 sm:gap-x-8 gap-y-3 items-start py-7 border-b border-stone-200/80 -mx-4 px-4 rounded-2xl transition-colors hover:bg-white hover:border-transparent hover:shadow-[0_8px_30px_rgba(28,25,23,0.06)]"
    >
      <div className="text-center pt-1">
        <p className="font-serif text-3xl sm:text-4xl font-bold leading-none text-stone-900 group-hover:text-dc transition-colors">
          {date.getDate()}
        </p>
        <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
          {date.toLocaleDateString('en-NG', { month: 'short' })}
        </p>
      </div>

      <div className="min-w-0">
        <h4 className="font-serif text-lg sm:text-xl font-bold text-stone-900 leading-snug tracking-tight group-hover:text-dc transition-colors">
          {t.title}
        </h4>
        <p className="mt-2 text-sm text-stone-500 leading-relaxed line-clamp-2 max-w-2xl">{teachingExcerpt(t.summary, 200)}</p>
        <p className="mt-3 text-xs font-medium text-stone-400">
          {t.speaker && <span className="text-gold-dark font-semibold">{t.speaker}</span>}
          {t.speaker && ' · '}
          {readMinutes(t.summary)} min read
        </p>
      </div>

      <span className="hidden sm:flex self-center w-11 h-11 rounded-full border border-stone-200 items-center justify-center text-stone-400 transition-all group-hover:bg-dc group-hover:border-dc group-hover:text-white group-hover:translate-x-1">
        <Arrow />
      </span>
    </Link>
  );
}

// ── Pagination ─────────────────────────────────────────────────────────────────

function Pager({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (n: number) => void }) {
  // First, last, and the pages either side of the current one, with gaps.
  const nums: (number | '…')[] = [];
  for (let n = 1; n <= pageCount; n++) {
    if (n === 1 || n === pageCount || Math.abs(n - page) <= 1) nums.push(n);
    else if (nums[nums.length - 1] !== '…') nums.push('…');
  }
  const step =
    'inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-semibold text-stone-600 transition-colors hover:bg-white hover:shadow-sm disabled:opacity-35 disabled:pointer-events-none cursor-pointer';
  return (
    <nav aria-label="Recap pages" className="mt-12 flex items-center justify-between gap-4">
      <button onClick={() => onChange(page - 1)} disabled={page <= 1} className={step}>
        <Arrow className="w-4 h-4 rotate-180" /> <span className="hidden sm:inline">Newer</span>
      </button>
      <div className="flex items-center gap-1">
        {nums.map((n, i) =>
          n === '…' ? (
            <span key={`gap-${i}`} className="w-8 text-center text-sm text-stone-400">…</span>
          ) : (
            <button
              key={n}
              onClick={() => onChange(n)}
              aria-current={n === page ? 'page' : undefined}
              className={`w-10 h-10 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                n === page ? 'bg-[#0a0f2e] text-white' : 'text-stone-500 hover:bg-white hover:text-stone-900 hover:shadow-sm'
              }`}
            >
              {n}
            </button>
          )
        )}
      </div>
      <button onClick={() => onChange(page + 1)} disabled={page >= pageCount} className={step}>
        <span className="hidden sm:inline">Older</span> <Arrow className="w-4 h-4" />
      </button>
    </nav>
  );
}
