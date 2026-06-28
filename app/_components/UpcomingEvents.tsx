'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { dataLayer, type FellowshipEvent } from '@/lib/data';
import Reveal from './Reveal';

export default function UpcomingEvents() {
  const [events, setEvents] = useState<FellowshipEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dataLayer.listFellowshipEvents()
      .then((evts) => setEvents(evts.filter((e) => e.image_url)))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && events.length === 0) return null;

  return (
    <section className="bg-stone-950 px-6 py-24">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <Reveal className="flex items-end justify-between mb-10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-3">
              Mark your calendar
            </p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
              Upcoming events
            </h2>
          </div>
          {events.length > 0 && (
            <p className="text-white/20 text-sm tabular-nums hidden sm:block">
              {events.length} event{events.length !== 1 ? 's' : ''}
            </p>
          )}
        </Reveal>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-3/4 rounded-2xl bg-stone-800/70 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map((ev, i) => (
              <Reveal key={ev.id} delay={i * 80} className="h-full">
                <div className="relative aspect-3/4 w-full rounded-2xl overflow-hidden group shadow-lg shadow-black/40">
                  <Image
                    src={ev.image_url!}
                    alt={ev.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
