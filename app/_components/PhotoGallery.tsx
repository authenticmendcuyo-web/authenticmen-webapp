'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, Expand } from 'lucide-react';

export type GalleryImage = { src: string; alt: string };

// Bento spans for exactly 8 tiles, in DOM order — a large feature tile, a
// tall tile, and a wide tile break up what would otherwise be eight
// identical squares. Default (sparse) grid auto-placement fills this
// perfectly with no gaps: relies on the tile count and order below.
const BENTO_8_SPANS = [
  'sm:col-span-2 sm:row-span-2', // 0 — feature tile
  '',                            // 1
  '',                            // 2
  '',                            // 3
  '',                            // 4
  '',                            // 5
  'sm:col-span-2',               // 6 — wide tile
  '',                            // 7
];

export default function PhotoGallery({
  images,
  layout = 'grid',
}: {
  images: GalleryImage[];
  layout?: 'grid' | 'bento8';
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const showPrev = useCallback(
    () => setOpenIndex((i) => (i === null ? i : (i - 1 + images.length) % images.length)),
    [images.length]
  );
  const showNext = useCallback(
    () => setOpenIndex((i) => (i === null ? i : (i + 1) % images.length)),
    [images.length]
  );

  useEffect(() => {
    if (openIndex === null) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [openIndex, close, showPrev, showNext]);

  return (
    <>
      <div
        className={
          layout === 'bento8'
            ? 'grid grid-cols-2 sm:grid-cols-4 sm:auto-rows-[9.5rem] md:auto-rows-[11rem] gap-3'
            : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3'
        }
      >
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            onClick={() => setOpenIndex(i)}
            aria-label={`View photo: ${img.alt}`}
            className={`group relative overflow-hidden rounded-2xl bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dc focus-visible:ring-offset-2 ${
              layout === 'bento8' ? `aspect-square sm:aspect-auto ${BENTO_8_SPANS[i] ?? ''}` : 'aspect-square'
            }`}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-stone-950/0 group-hover:bg-stone-950/40 motion-safe:transition-colors motion-safe:duration-300 flex items-center justify-center">
              <Expand className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 motion-safe:transition-opacity motion-safe:duration-300" />
            </div>
          </button>
        ))}
      </div>

      {openIndex !== null &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={images[openIndex].alt}
            className="fixed inset-0 z-50 bg-stone-950/95 flex items-center justify-center px-4 py-10 motion-safe:animate-[fadeIn_0.2s_ease-out]"
            onClick={close}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute top-5 right-5 sm:top-8 sm:right-8 text-white/70 hover:text-white transition-colors p-2"
            >
              <X className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); showPrev(); }}
              aria-label="Previous photo"
              className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors p-2"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>

            <div className="relative w-full h-full max-w-5xl flex flex-col items-center justify-center" onClick={(e) => e.stopPropagation()}>
              <div className="relative w-full max-h-[80vh] aspect-[4/5] sm:aspect-video">
                <Image
                  src={images[openIndex].src}
                  alt={images[openIndex].alt}
                  fill
                  sizes="90vw"
                  className="object-contain"
                  priority
                />
              </div>
              <p className="mt-5 text-white/40 text-xs font-semibold uppercase tracking-[0.2em]">
                {openIndex + 1} / {images.length}
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); showNext(); }}
              aria-label="Next photo"
              className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors p-2"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
