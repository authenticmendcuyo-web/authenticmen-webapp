'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { dataLayer, type GalleryPhoto } from '@/lib/data';
import Reveal from './Reveal';
import PhotoGallery from './PhotoGallery';

const PREVIEW_COUNT = 8;

export default function PhotoGallerySection() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dataLayer.listGalleryPhotos().then(setPhotos).finally(() => setLoading(false));
  }, []);

  if (!loading && photos.length === 0) return null;

  const preview = photos.slice(0, PREVIEW_COUNT).map((p) => ({ src: p.url, alt: p.alt }));

  
  return (
    <section className="px-6 py-24 max-w-6xl mx-auto">
      <Reveal className="text-center mb-14">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-3">
          Moments together
        </p>
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight">
          Photo gallery
        </h2>
        <p className="text-stone-400 mt-4 max-w-md mx-auto text-[15px]">
          A look at Authentic Men in worship, fellowship, and life together.
        </p>
      </Reveal>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: PREVIEW_COUNT }).map((_, i) => (
            <div key={i} className="aspect-square rounded-2xl bg-stone-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <Reveal delay={150}>
            <PhotoGallery images={preview} />
          </Reveal>
          <Reveal delay={200} className="text-center mt-10">
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 text-sm font-semibold text-dc hover:text-dc-dark transition-colors"
            >
              View the full gallery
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
