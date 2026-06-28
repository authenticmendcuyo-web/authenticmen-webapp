'use client';

import { useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { dataLayer, type FellowshipEvent } from '@/lib/data';
import Reveal from './Reveal';

export default function UpcomingEvents() {
  const [events, setEvents]     = useState<FellowshipEvent[]>([]);
  const [loading, setLoading]   = useState(true);
  const [lightbox, setLightbox] = useState<FellowshipEvent | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [containerW, setContainerW] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dataLayer.listFellowshipEvents()
      .then(evts => setEvents(evts.filter(e => e.image_url)))
      .finally(() => setLoading(false));
  }, []);

  // Measure synchronously before paint to avoid layout flash
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setContainerW(el.offsetWidth);
  }, []);

  // Keep updated on resize
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setContainerW(entry.contentRect.width);
      setSlideIdx(0);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Default visible=1 (mobile-first) so the carousel is always correct before measurement
  const visible   = containerW < 640 ? 1 : 3;
  const cardWidth = containerW > 0 ? containerW / visible : 0;
  const maxIdx    = Math.max(0, events.length - visible);
  const canPrev   = slideIdx > 0;
  const canNext   = slideIdx < maxIdx;

  function slide(dir: 1 | -1) {
    setSlideIdx(prev => Math.max(0, Math.min(maxIdx, prev + dir)));
  }

  // Auto-advance: loops back to start when it reaches the end; pauses when lightbox is open
  useEffect(() => {
    if (events.length <= visible || lightbox) return;
    const timer = setInterval(() => {
      setSlideIdx(prev => (prev >= maxIdx ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [events.length, visible, maxIdx, lightbox]);

  // Lightbox
  const close = useCallback(() => setLightbox(null), []);
  const lbIdx = lightbox ? events.findIndex(e => e.id === lightbox.id) : -1;

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [lightbox, close]);

  if (!loading && events.length === 0) return null;

  return (
    <>
      <section className="bg-stone-950 px-6 py-24">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <Reveal className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-3">
                Mark your calendar
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
                Upcoming events
              </h2>
            </div>
            {/* Arrow controls */}
            {events.length > visible && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => slide(-1)}
                  disabled={!canPrev}
                  aria-label="Previous"
                  className="w-9 h-9 rounded-full bg-white/8 hover:bg-white/14 disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white">
                    <path fillRule="evenodd" d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
                  </svg>
                </button>
                <button
                  onClick={() => slide(1)}
                  disabled={!canNext}
                  aria-label="Next"
                  className="w-9 h-9 rounded-full bg-white/8 hover:bg-white/14 disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white">
                    <path fillRule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            )}
          </Reveal>

          {/* Carousel track */}
          <div ref={containerRef} className="overflow-hidden">
            {loading ? (
              <div className="flex">
                {[0, 1, 2].map(i => (
                  <div key={i} className="flex-none w-1/3 px-2.5">
                    <div className="aspect-3/4 rounded-2xl bg-stone-800/70 animate-pulse" />
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(${cardWidth ? -(slideIdx * cardWidth) : 0}px)` }}
              >
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex-none px-2.5"
                    style={{ width: cardWidth ? `${cardWidth}px` : '100%' }}
                  >
                    <button
                      onClick={() => setLightbox(ev)}
                      className="relative w-full aspect-3/4 rounded-2xl overflow-hidden group shadow-lg shadow-black/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dc focus-visible:ring-offset-2 focus-visible:ring-offset-stone-950"
                      aria-label={`View ${ev.name}`}
                    >
                      <Image
                        src={ev.image_url!}
                        alt={ev.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300 flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/60 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2">
                          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white">
                            <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                            <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
                          </svg>
                          <span className="text-white text-xs font-semibold">View</span>
                        </div>
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dot indicators */}
          {events.length > visible && (
            <div className="flex justify-center gap-1.5 mt-8">
              {Array.from({ length: maxIdx + 1 }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlideIdx(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`rounded-full transition-all duration-300 ${
                    i === slideIdx ? 'w-6 h-1.5 bg-dc' : 'w-1.5 h-1.5 bg-white/20 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-stone-950/95 backdrop-blur-sm"
          onClick={close}
        >
          <button
            onClick={close}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            aria-label="Close"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-white">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>

          <div
            className="relative w-full max-w-md max-h-[88vh] aspect-3/4"
            onClick={e => e.stopPropagation()}
          >
            <Image
              src={lightbox.image_url!}
              alt={lightbox.name}
              fill
              className="object-contain rounded-xl"
              sizes="(max-width: 640px) 100vw, 448px"
              priority
            />
          </div>

          {events.length > 1 && (
            <>
              <button
                onClick={e => { e.stopPropagation(); setLightbox(events[lbIdx - 1]); }}
                disabled={lbIdx === 0}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
                aria-label="Previous"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-white">
                  <path fillRule="evenodd" d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
                </svg>
              </button>
              <button
                onClick={e => { e.stopPropagation(); setLightbox(events[lbIdx + 1]); }}
                disabled={lbIdx === events.length - 1}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
                aria-label="Next"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-white">
                  <path fillRule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                </svg>
              </button>
            </>
          )}

          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-white/40 text-xs tabular-nums">
            {lbIdx + 1} / {events.length}
          </p>
        </div>
      )}
    </>
  );
}
