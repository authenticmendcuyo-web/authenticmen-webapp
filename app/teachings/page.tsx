'use client';

import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { dataLayer, type Teaching } from '@/lib/data';
import SiteHeader from '../_components/SiteHeader';
import SiteFooter from '../_components/SiteFooter';
import Reveal from '../_components/Reveal';
import { TeachingCard } from '../_components/TeachingCard';

export default function TeachingsPage() {
  const [teachings, setTeachings] = useState<Teaching[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dataLayer.listTeachings().then(setTeachings).finally(() => setLoading(false));
  }, []);

  const featured = teachings[0];

  // Group ALL teachings by series (including the featured one, so a series
  // section always shows its full part count) — series-less teachings other
  // than the featured one become standalone "more recaps" cards.
  const seriesMap = new Map<string, Teaching[]>();
  const standalone: Teaching[] = [];
  for (const t of teachings) {
    if (t.series) {
      if (!seriesMap.has(t.series)) seriesMap.set(t.series, []);
      seriesMap.get(t.series)!.push(t);
    } else if (t.id !== featured.id) {
      standalone.push(t);
    }
  }
  const seriesGroups = [...seriesMap.entries()]
    .map(([series, items]) => ({
      series,
      items: [...items].sort(
        (a, b) => (b.series_order ?? 0) - (a.series_order ?? 0) || b.teaching_date.localeCompare(a.teaching_date)
      ),
    }))
    .sort((a, b) => {
      const latest = (items: Teaching[]) => items.reduce((m, t) => (t.teaching_date > m ? t.teaching_date : m), items[0].teaching_date);
      return latest(b.items).localeCompare(latest(a.items));
    });

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 antialiased">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero band */}
        <div className="relative bg-stone-950 px-6 pt-20 pb-16 overflow-hidden">
          <div className="pointer-events-none absolute top-0 right-0 w-80 h-80 rounded-full bg-amber-500/6 blur-3xl" />
          <Reveal className="relative max-w-3xl mx-auto text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/20 flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-5 h-5 text-amber-400" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400/90 mb-3">
              Daily 4am teaching
            </p>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white leading-tight">
              Teaching recaps
            </h1>
            <p className="text-white/60 mt-4 max-w-md mx-auto text-[15px] leading-relaxed">
              Missed the call? Here&rsquo;s a written recap of what was shared —
              for every brother, whether you joined or not.
            </p>
          </Reveal>
        </div>

        <section className="px-6 py-16 md:py-20 max-w-6xl mx-auto">
          {loading ? (
            <div className="space-y-4">
              <div className="h-56 rounded-2xl bg-white border border-stone-100 animate-pulse" />
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 rounded-2xl bg-white border border-stone-100 animate-pulse" />
              ))}
            </div>
          ) : teachings.length === 0 ? (
            <p className="text-center text-stone-400 text-sm py-10">No teachings posted yet — check back soon.</p>
          ) : (
            <div className="space-y-4">
              <Reveal className="max-w-3xl mx-auto">
                <TeachingCard teaching={featured} featured />
              </Reveal>

              {seriesGroups.map((group) => (
                <div key={group.series} className="pt-2">
                  <div className="flex items-baseline gap-2 mb-4 px-1">
                    <p className="text-sm font-bold text-stone-700">{group.series}</p>
                    <span className="text-xs font-semibold text-stone-400 shrink-0">
                      ({group.items.length} part{group.items.length !== 1 ? 's' : ''})
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                    {group.items.map((t, i) => (
                      <Reveal key={t.id} delay={i * 60} className="h-full">
                        <TeachingCard teaching={t} />
                      </Reveal>
                    ))}
                  </div>
                </div>
              ))}

              {standalone.length > 0 && (
                <div className="pt-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 mb-4 px-1">
                    More recaps
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                    {standalone.map((t, i) => (
                      <Reveal key={t.id} delay={i * 60} className="h-full">
                        <TeachingCard teaching={t} />
                      </Reveal>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
