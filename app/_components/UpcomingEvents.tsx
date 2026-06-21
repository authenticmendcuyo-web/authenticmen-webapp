'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { dataLayer, type FellowshipEvent } from '@/lib/data';
import Reveal from './Reveal';

function formatEventDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return {
    day: d,
    month: date.toLocaleDateString('en-NG', { month: 'short' }),
  };
}

export default function UpcomingEvents() {
  const [events, setEvents] = useState<FellowshipEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dataLayer.listFellowshipEvents().then(setEvents).finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const upcoming = events.filter((e) => e.date >= today);

  if (!loading && upcoming.length === 0) return null;

  return (
    <section className="px-6 py-24 max-w-4xl mx-auto">
      <Reveal className="text-center mb-14">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-3">
          Mark your calendar
        </p>
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight">
          Upcoming events
        </h2>
      </Reveal>

      {loading ? (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-stone-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {upcoming.map((ev, i) => {
            const { day, month } = formatEventDate(ev.date);
            return (
              <Reveal key={ev.id} delay={i * 100}>
                <Link
                  href={`/events/${ev.id}`}
                  className="flex items-start gap-5 bg-white border border-stone-100 rounded-2xl p-5 hover:border-stone-200 hover:shadow-sm transition-all"
                >
                  <div className="shrink-0 w-16 h-16 rounded-xl bg-dc/5 border border-dc/10 flex flex-col items-center justify-center text-dc">
                    <span className="text-[10px] font-bold uppercase tracking-wide">{month}</span>
                    <span className="text-xl font-serif font-bold leading-none mt-0.5">{day}</span>
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p className="font-serif font-bold text-stone-900 text-base leading-snug">{ev.name}</p>
                    <p className="text-stone-400 text-sm mt-0.5">
                      {[ev.time, ev.location].filter(Boolean).join(' · ')}
                    </p>
                    {ev.description && <p className="text-stone-400 text-sm mt-1.5 leading-relaxed line-clamp-2">{ev.description}</p>}
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}
