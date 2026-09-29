'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { dataLayer, type PublicNugget } from '@/lib/data';

const SPEED = 28;        // auto-scroll, px per second
const MIN_PER_SET = 6;   // repeat short lists so the loop never shows a gap

// "Nuggets from this message" on a teaching page: the real nugget cards in an
// endless strip that drifts on its own and can be dragged or swiped. Nuggets
// appear once an admin has shared them to the WhatsApp group.
export default function TeachingNuggets({ teachingId }: { teachingId: string }) {
  const [nuggets, setNuggets] = useState<PublicNugget[]>([]);
  const [upcoming, setUpcoming] = useState(0);

  useEffect(() => {
    dataLayer
      .getTeachingNuggets(teachingId)
      .then((r) => { setNuggets(r.nuggets); setUpcoming(r.upcoming); })
      .catch(() => null); // the section simply doesn't show
  }, [teachingId]);

  if (nuggets.length === 0) return null;

  return (
    <section id="nuggets" className="relative overflow-hidden bg-[#0a0f2e] py-20 mb-20 scroll-mt-20">
      {/* Same grid texture and gold glow as the rest of the site */}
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
      <div className="absolute -top-20 right-0 w-96 h-96 rounded-full bg-gold/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-6 mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold mb-3">Daily nuggets</p>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">Nuggets from this message</h2>
          <p className="text-white/50 mt-3 text-[15px] max-w-lg">
            Faith comes by hearing. Carry one of these with you today.
            {upcoming > 0 && (
              <span className="text-white/70">
                {` ${upcoming} more ${upcoming === 1 ? 'is' : 'are'} coming — new ones are added each morning.`}
              </span>
            )}
          </p>
        </div>
        <p className="text-xs text-white/35">{nuggets.length >= 3 ? 'Drag to explore · tap a card to open it' : 'Tap a card to open it'}</p>
      </div>

      {nuggets.length >= 3 ? (
        <NuggetStrip nuggets={nuggets} />
      ) : (
        // One or two cards: a looping strip would just repeat them, so show them still.
        <div className="relative max-w-6xl mx-auto px-6 flex flex-wrap gap-5">
          {nuggets.map((n) => (
            <NuggetCard key={n.id} nugget={n} />
          ))}
        </div>
      )}
    </section>
  );
}

function NuggetStrip({ nuggets }: { nuggets: PublicNugget[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const pos = useRef(0);             // scroll position kept as a float; scrollLeft rounds
  const paused = useRef(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);

  // One "set" of cards; the strip renders three sets and wraps between them.
  const set = Array.from({ length: Math.ceil(MIN_PER_SET / nuggets.length) }, () => nuggets).flat();

  useEffect(() => {
    const el = trackRef.current;
    const first = setRef.current;
    if (!el || !first) return;
    const setWidth = () => first.offsetWidth;

    // Start on the middle set so there is room to scroll both ways.
    pos.current = setWidth();
    el.scrollLeft = pos.current;

    // Keep the view inside the middle set: jumping by exactly one set width
    // looks identical, which is what makes the loop endless.
    const wrap = () => {
      const w = setWidth();
      if (pos.current >= 2 * w) pos.current -= w;
      else if (pos.current < w * 0.5) pos.current += w;
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      if (!paused.current && !reduceMotion) {
        pos.current += SPEED * dt;
        wrap();
        el.scrollLeft = pos.current;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // Swipes and trackpad scrolling move the strip natively — follow them.
    const onScroll = () => {
      if (Math.abs(el.scrollLeft - pos.current) > 2) {
        pos.current = el.scrollLeft;
        wrap();
        if (Math.abs(el.scrollLeft - pos.current) > 2) el.scrollLeft = pos.current;
      }
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', onScroll);
    };
  }, [set.length]);

  const pause = () => {
    paused.current = true;
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
  };
  const resumeSoon = (ms = 1500) => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => { paused.current = false; }, ms);
  };

  // Mouse drag (touch already scrolls natively).
  const onPointerDown = (e: React.PointerEvent) => {
    pause();
    if (e.pointerType !== 'mouse') return;
    drag.current = { x: e.clientX, start: trackRef.current!.scrollLeft, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    trackRef.current!.scrollLeft = d.start - dx;
  };
  const endDrag = () => {
    setTimeout(() => { drag.current = null; }, 0); // after the click that follows a drag
    resumeSoon();
  };

  const card = (n: PublicNugget, key: string) => (
    <NuggetCard key={key} nugget={n} onClick={(e) => { if (drag.current?.moved) e.preventDefault(); }} />
  );

  return (
    <div
      ref={trackRef}
      onMouseEnter={pause}
      onMouseLeave={() => resumeSoon(300)}
      onTouchStart={pause}
      onTouchEnd={() => resumeSoon(2500)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerLeave={() => { if (drag.current) endDrag(); }}
      className="relative flex overflow-x-auto cursor-grab active:cursor-grabbing select-none py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{
        maskImage: 'linear-gradient(90deg, transparent, black 6%, black 94%, transparent)',
        WebkitMaskImage: 'linear-gradient(90deg, transparent, black 6%, black 94%, transparent)',
      }}
    >
      {[0, 1, 2].map((copy) => (
        // Each set carries its own trailing gap, so all three are the same width.
        <div key={copy} ref={copy === 0 ? setRef : undefined} className="flex shrink-0 gap-5 pr-5" aria-hidden={copy !== 1}>
          {set.map((n, i) => card(n, `${copy}-${i}-${n.id}`))}
        </div>
      ))}
    </div>
  );
}

// The real nugget card image, opening full size in a new tab.
function NuggetCard({ nugget: n, onClick }: { nugget: PublicNugget; onClick?: (e: React.MouseEvent) => void }) {
  return (
    <a
      href={`/api/nuggets/${n.id}/card`}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      onClick={onClick}
      className="shrink-0 w-60 sm:w-72 rounded-2xl overflow-hidden ring-1 ring-white/10 shadow-2xl shadow-black/40 transition-transform duration-300 hover:-translate-y-1 hover:ring-gold/40"
    >
      <Image
        src={`/api/nuggets/${n.id}/card`}
        alt={n.quote}
        width={1080}
        height={1350}
        sizes="(max-width: 640px) 240px, 288px"
        draggable={false}
        className="w-full h-auto select-none"
      />
    </a>
  );
}
