'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { BookOpen } from 'lucide-react';
import { dataLayer, type Teaching } from '@/lib/data';
import { formatTeachingDate, readMinutes } from '@/lib/teachings';
import SiteHeader from '../../_components/SiteHeader';
import SiteFooter from '../../_components/SiteFooter';
import { TeachingCard } from '../../_components/TeachingCard';

type LoadState = 'loading' | 'found' | 'not-found';

export default function TeachingDetailPage() {
  const params = useParams<{ id: string }>();
  const [teaching, setTeaching] = useState<Teaching | null>(null);
  const [more, setMore] = useState<Teaching[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('loading');

  useEffect(() => {
    dataLayer.getTeaching(params.id).then((t) => {
      setTeaching(t);
      setLoadState(t ? 'found' : 'not-found');
    });
    dataLayer.listTeachings().then((all) => {
      setMore(all.filter((t) => t.id !== params.id).slice(0, 3));
    });
  }, [params.id]);

  // ── Loading ───────────────────────────────────────────────────

  if (loadState === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="w-6 h-6 rounded-full border-2 border-stone-300 border-t-stone-700 animate-spin" />
      </div>
    );
  }

  // ── Not found ─────────────────────────────────────────────────

  if (loadState === 'not-found' || !teaching) {
    return (
      <div className="min-h-screen flex flex-col bg-stone-50">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center max-w-sm">
            <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6 text-stone-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
              </svg>
            </div>
            <h1 className="text-xl font-serif font-bold text-stone-900 mb-2">Teaching not found</h1>
            <p className="text-stone-400 text-sm mb-6">This recap may have been removed or the link is incorrect.</p>
            <Link href="/teachings" className="inline-flex items-center gap-2 text-sm font-semibold text-dc hover:text-dc-dark transition-colors">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
              </svg>
              Back to teachings
            </Link>
          </div>
        </div>
        <SiteFooter />
      </div>
    );
  }

  // ── Detail ────────────────────────────────────────────────────

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 antialiased">
      <SiteHeader />

      <main className="flex-1">
        {/* Dark header band */}
        <div className="relative bg-stone-950 px-6 pt-20 pb-14 overflow-hidden">
          <div className="pointer-events-none absolute top-0 right-0 w-80 h-80 rounded-full bg-amber-500/6 blur-3xl" />
          <div className="relative max-w-2xl mx-auto">
            <Link
              href="/teachings"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/40 hover:text-white/70 transition-colors mb-8"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
              </svg>
              Back to teachings
            </Link>

            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/20 flex items-center justify-center mb-6">
              <BookOpen className="w-5 h-5 text-amber-400" />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400/90 mb-4">
              {formatTeachingDate(teaching.teaching_date)}
              {teaching.speaker && <span className="text-white/45"> &middot; {teaching.speaker}</span>}
              <span className="text-white/45"> &middot; {readMinutes(teaching.summary)} min read</span>
            </p>
            <h1 className="text-3xl md:text-5xl font-serif font-bold text-white leading-tight">
              {teaching.title}
            </h1>
          </div>
        </div>

        {/* Article body */}
        <article className="px-6 py-14 max-w-2xl mx-auto">
          <div className="prose prose-stone prose-sm md:prose-base max-w-none prose-p:text-stone-600 prose-p:leading-relaxed prose-headings:font-serif prose-strong:text-stone-800">
            <ReactMarkdown>{teaching.summary}</ReactMarkdown>
          </div>

          {teaching.recording_url && (
            <div className="mt-10 pt-8 border-t border-stone-100">
              <a
                href={teaching.recording_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold bg-dc hover:bg-dc-dark text-white px-5 py-3 rounded-lg transition-colors"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M2 10a8 8 0 1 1 16 0 8 8 0 0 1-16 0Zm6.39-2.908a.75.75 0 0 1 .766.027l3.5 2.25a.75.75 0 0 1 0 1.262l-3.5 2.25A.75.75 0 0 1 8 12.25v-4.5a.75.75 0 0 1 .39-.658Z" clipRule="evenodd" />
                </svg>
                Watch or listen to the full session
              </a>
            </div>
          )}
        </article>

        {/* More teachings */}
        {more.length > 0 && (
          <section className="px-6 pb-20 max-w-6xl mx-auto">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 mb-4 px-1">
              More recaps
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {more.map((t) => (
                <TeachingCard key={t.id} teaching={t} />
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
