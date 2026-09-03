'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

// A calm, deliberate pace: each photo holds for a while, then every moving
// piece (CURRENT, STACK, and the NEXT/PREV peeks) transitions together in
// one unhurried motion — nothing races ahead of anything else. The 1200ms
// transition duration is set directly on each element below (Tailwind
// can't resolve an arbitrary value from a JS constant), so if this changes,
// update every "duration-[1200ms]" below to match.
const INTERVAL_MS = 5800;

type Placement = {
  left?: string;
  right?: string;
  top: string;
  width: string;
  height: string;
  rotate: number;
  opacity: number;
  filter: string;
  zIndex: number;
};

// Three named slots. CURRENT is the sharp photo in focus, anchored toward
// the right — the next photo physically slides in from NEXT to take its
// place. PREV sits low-opacity and grayscale under the text column on the
// left — deliberately behind the headline. NEXT peeks off the right edge,
// clipped by the section, bright enough to read as a real second photo (not
// just a sliver) so it balances the STACK tile on the left. Every other
// photo in the deck parks invisibly at the slot it's headed toward, so
// nothing ever pops or jumps.
const CURRENT: Placement = {
  right: '5%',
  top: '50%',
  width: '40%',
  height: '70%',
  rotate: 0,
  opacity: 1,
  filter: 'none',
  zIndex: 30,
};
const NEXT: Placement = {
  right: '-3%',
  top: '48%',
  width: '30%',
  height: '52%',
  rotate: 5,
  opacity: 0.85,
  filter: 'grayscale(30%) brightness(0.82) saturate(1.1)',
  zIndex: 20,
};
const PREV: Placement = {
  left: '-6%',
  top: '46%',
  width: '38%',
  height: '58%',
  rotate: -4,
  opacity: 0.55,
  filter: 'grayscale(45%) brightness(0.65) saturate(1.1)',
  zIndex: 10,
};

// STACK — a photo tile that fills the gap between the text column and the
// CURRENT card, tucked slightly under its left edge. Balances the visible
// NEXT peek on the right with a matching anchor on the left, instead of
// leaving that gap empty. Pulled in further than CURRENT's left edge (55%)
// so it never reaches into the text column. Same muted, background-like
// treatment as NEXT — it's a supporting photo, not a second focal point.
const STACK: Placement = {
  left: '47%',
  top: '50%',
  width: '11%',
  height: '56%',
  rotate: -3,
  opacity: 0.85,
  filter: 'grayscale(30%) brightness(0.82) saturate(1.1)',
  zIndex: 25,
};

function placementFor(rel: number, n: number): Placement {
  if (rel === 0) return CURRENT;
  const half = Math.floor(n / 2);
  const onRight = rel <= half;
  const dist = onRight ? rel : n - rel;
  const base = onRight ? NEXT : PREV;
  return dist === 1 ? base : { ...base, opacity: 0 };
}

function toStyle(p: Placement): React.CSSProperties {
  return {
    left: p.left,
    right: p.right,
    top: p.top,
    width: p.width,
    height: p.height,
    transform: `translateY(-50%) rotate(${p.rotate}deg)`,
    opacity: p.opacity,
    filter: p.filter,
    zIndex: p.zIndex,
  };
}

export default function HeroImageFan({
  images,
  alt,
  stackImages,
}: {
  images: string[];
  alt: string;
  stackImages?: { src: string; alt: string }[];
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = images.length;

  useEffect(() => {
    if (n < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % n), INTERVAL_MS);
    return () => clearInterval(id);
  }, [n, paused]);

  return (
    <>
      {/* ── Desktop / wide — runs the full width of the hero, under the text ──
          z-0 (not auto) is deliberate: it gives this layer its own stacking
          context so the internal z-10/20/30/40 values used to order the
          photos among themselves stay scoped here, and never compete with
          the text column's z-10 above. */}
      <div
        className="hidden lg:block absolute inset-y-0 inset-x-0 z-0"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {images.map((src, i) => {
          const rel = (i - index + n) % n;
          const isCurrent = rel === 0;
          return (
            <div
              key={src}
              className={
                isCurrent
                  ? 'absolute rounded-[2rem] overflow-hidden ring-1 ring-white/10 shadow-2xl shadow-black/60 motion-safe:transition-all motion-safe:duration-[1200ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]'
                  // Supporting photos get no card chrome at all — a radial mask
                  // feathers every edge to transparent so the shape dissolves
                  // into the background instead of reading as a stray box.
                  : 'absolute overflow-hidden motion-safe:transition-all motion-safe:duration-[1200ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]'
              }
              style={{
                ...toStyle(placementFor(rel, n)),
                ...(isCurrent
                  ? {}
                  : {
                      maskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, black 35%, transparent 75%)',
                      WebkitMaskImage:
                        'radial-gradient(ellipse 60% 60% at 50% 50%, black 35%, transparent 75%)',
                    }),
              }}
              aria-hidden={!isCurrent}
            >
              <Image
                src={src}
                alt={isCurrent ? alt : ''}
                fill
                priority={i === 0}
                sizes="45vw"
                className="object-cover object-center"
              />
              {isCurrent ? (
                <>
                  {/* Navy wash across the whole photo — without this it's the
                      only element in the fan with no tint, so it reads as a
                      bright, disconnected rectangle instead of belonging to
                      the scene */}
                  <div className="absolute inset-0 bg-[#0a0f2e]/20 mix-blend-multiply" />
                  <div className="absolute inset-0 bg-gradient-to-t from-dc-dark/35 via-transparent to-transparent" />
                </>
              ) : (
                // Brand-blue duotone on the supporting photos, instead of flat grayscale
                <div className="absolute inset-0 bg-dc/45 mix-blend-color" />
              )}
            </div>
          );
        })}

        {/* STACK — balancing tile, left of CURRENT, tucked under its edge.
            Driven by the same `index` as CURRENT (not its own timer), so
            the two always crossfade together, in the same beat. */}
        {stackImages && stackImages.length > 0 && (
          <div
            className="absolute overflow-hidden"
            style={{
              ...toStyle(STACK),
              maskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, black 35%, transparent 75%)',
              WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, black 35%, transparent 75%)',
            }}
          >
            {stackImages.map((p, i) => (
              <Image
                key={p.src}
                src={p.src}
                alt={i === index % stackImages.length ? p.alt : ''}
                fill
                sizes="15vw"
                aria-hidden={i !== index % stackImages.length}
                className={`object-cover object-center motion-safe:transition-opacity motion-safe:duration-[1200ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  i === index % stackImages.length ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}
            {/* Brand-blue duotone, same treatment as the NEXT/PREV peeks */}
            <div className="absolute inset-0 bg-dc/45 mix-blend-color" />
          </div>
        )}

        {/* Floating scripture card — breaks out of the main photo's bottom-right edge */}
        <div className="absolute right-[3%] bottom-[10%] z-40 w-64 bg-[#0d1338]/95 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-2xl shadow-black/50">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-dc-light" />
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/40">
              Word for the brotherhood
            </p>
          </div>
          <p className="text-white text-sm leading-relaxed italic mb-3">
            &ldquo;Iron sharpens iron, and one man sharpens another.&rdquo;
          </p>
          <p className="text-dc-light text-[10px] font-bold uppercase tracking-[0.2em]">
            Proverbs 27:17
          </p>
        </div>

        {/* Dot indicators */}
        <div className="absolute bottom-4 right-[5%] z-40 flex items-center gap-1.5">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                i === index ? 'w-6 bg-dc-light' : 'w-1.5 bg-white/25 hover:bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>

      {/* ── Mobile / tablet — the photo IS the section background, text sits
          on top of it directly. Same concept as the desktop fan (image
          under the text, not a card below it), just simplified for a small
          screen: full-bleed, with a bottom-heavy scrim so the heading stays
          legible near the top while the photo still reads clearly further
          down. Rotates through the deck like desktop, but only one photo is
          ever mounted at a time (key-remount + fade-in) rather than
          crossfading two stacked images — that's what avoids the muddy
          double-exposure the boxed version had. */}
      <div className="lg:hidden absolute inset-0">
        <Image
          key={images[index]}
          src={images[index]}
          alt={alt}
          fill
          priority={index === 0}
          sizes="100vw"
          className="object-cover object-center motion-safe:animate-[fadeIn_0.8s_ease-out]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10,15,46,0.93) 0%, rgba(10,15,46,0.88) 55%, rgba(10,15,46,0.55) 72%, rgba(10,15,46,0.97) 100%)',
          }}
        />
        <div className="absolute inset-0 bg-dc/20 mix-blend-multiply" />
      </div>

      {/* Scripture card — a normal flex child, pinned to the bottom of the
          section by mt-auto (the section is flex-col on mobile), sitting
          over the photo rather than inside a separate boxed image. */}
      <div className="lg:hidden relative z-10 mx-6 mt-auto mb-16 bg-[#0d1338]/95 backdrop-blur-md border border-white/10 rounded-2xl p-4">
        <p className="text-white text-sm leading-relaxed italic mb-1.5">
          &ldquo;Iron sharpens iron, and one man sharpens another.&rdquo;
        </p>
        <p className="text-dc-light text-[10px] font-bold uppercase tracking-[0.2em]">
          Proverbs 27:17
        </p>
      </div>
    </>
  );
}
