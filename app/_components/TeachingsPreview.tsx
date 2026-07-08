'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { dataLayer, type Teaching } from '@/lib/data';
import Reveal from './Reveal';
import { TeachingCard } from './TeachingCard';

const PREVIEW_COUNT = 3;

export default function TeachingsPreview() {
  const [teachings, setTeachings] = useState<Teaching[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dataLayer.listTeachings().then(setTeachings).finally(() => setLoading(false));
  }, []);

  if (!loading && teachings.length === 0) return null;

  const preview = teachings.slice(0, PREVIEW_COUNT);

  return (
    <section className="px-6 py-24 max-w-6xl mx-auto">
      <Reveal className="text-center mb-14">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-3">
          Daily 4am teaching
        </p>
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight">
          Teaching recaps
        </h2>
        <p className="text-stone-400 mt-4 max-w-md mx-auto text-[15px]">
          Missed the call? Read what was shared — no sign-in required.
        </p>
      </Reveal>

      {loading ? (
        <div className="grid sm:grid-cols-3 gap-5">
          {Array.from({ length: PREVIEW_COUNT }).map((_, i) => (
            <div key={i} className="h-48 rounded-2xl bg-stone-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {preview.map((t, i) => (
              <Reveal key={t.id} delay={i * 80} className="h-full">
                <TeachingCard teaching={t} />
              </Reveal>
            ))}
          </div>
          <Reveal delay={200} className="text-center mt-10">
            <Link
              href="/teachings"
              className="inline-flex items-center gap-2 text-sm font-semibold text-dc hover:text-dc-dark transition-colors"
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
