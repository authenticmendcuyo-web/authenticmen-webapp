'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { dataLayer, type Teaching } from '@/lib/data';
import Reveal from './Reveal';
import { TeachingCard } from './TeachingCard';

const PREVIEW_COUNT = 6;
const STEP_MS = 5000;

export default function TeachingsPreview() {
  const [teachings, setTeachings] = useState<Teaching[]>([]);
  const [loading, setLoading] = useState(true);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dataLayer.listTeachings().then(setTeachings).finally(() => setLoading(false));
  }, []);

  // Holds each card for STEP_MS, then scrolls smoothly to the next one —
  // a deliberate step, not a continuous drift. Loops back to the start once
  // it reaches the end.
  useEffect(() => {
    if (loading || paused || teachings.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const id = setInterval(() => {
      const el = trackRef.current;
      const card = el?.children[0] as HTMLElement | undefined;
      if (!el || !card) return;

      const step = card.getBoundingClientRect().width + 20; // + the track's gap
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: 'smooth' });
    }, STEP_MS);
    return () => clearInterval(id);
  }, [loading, paused, teachings.length]);

  if (!loading && teachings.length === 0) return null;

  const preview = teachings.slice(0, PREVIEW_COUNT);

  return (
    <section className="relative overflow-hidden bg-[#0a0f2e] py-24">
      {/* Same grid texture as the hero / pillars / footer, so the page
          reads as one system, not a patchwork of sections */}
      <div
        className="absolute inset-0 opacity-[0.25] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse 70% 70% at 50% 30%, black 30%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 30%, black 30%, transparent 85%)',
        }}
      />

      <Reveal className="relative px-6 max-w-6xl mx-auto mb-10">
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
          Teaching recaps
        </h2>
        <p className="text-white/50 mt-3 text-[15px] max-w-md">
          Missed the call? Read what was shared. No sign-in required.
        </p>
      </Reveal>

      {loading ? (
        <div className="relative px-6 grid sm:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-76 rounded-2xl bg-white/[0.04] border border-white/10 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Kept inside the same max-w-6xl column as the rest of the page —
              it scrolls, it doesn't bleed past the site's reading width */}
          <div
            className="relative max-w-6xl mx-auto px-6"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div
              ref={trackRef}
              className="flex items-start gap-5 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              // Fades the right edge so a partly-visible card trails off rather than being cut
              style={{
                maskImage: 'linear-gradient(90deg, black 85%, transparent)',
                WebkitMaskImage: 'linear-gradient(90deg, black 85%, transparent)',
              }}
            >
              {preview.map((t) => (
                <div key={t.id} className="shrink-0 w-72 sm:w-80 snap-start">
                  <TeachingCard teaching={t} dense tone="dark" />
                </div>
              ))}
            </div>
          </div>

          <Reveal delay={150} className="relative px-6 max-w-6xl mx-auto mt-8 text-right">
            <Link
              href="/teachings"
              className="inline-flex items-center gap-2 text-sm font-semibold text-gold hover:text-gold-dark transition-colors"
            >
              Read all teachings
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
              </svg>
            </Link>
          </Reveal>
        </>
      )}
    </section>
  );
}
