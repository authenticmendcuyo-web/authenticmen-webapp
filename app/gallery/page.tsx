'use client';

import { useEffect, useState } from 'react';
import { dataLayer, type GalleryPhoto } from '@/lib/data';
import SiteHeader from "../_components/SiteHeader";
import SiteFooter from "../_components/SiteFooter";
import PhotoGallery from "../_components/PhotoGallery";
import Reveal from "../_components/Reveal";

export default function GalleryPage() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dataLayer.listGalleryPhotos().then(setPhotos).finally(() => setLoading(false));
  }, []);

  const images = photos.map((p) => ({ src: p.url, alt: p.alt }));

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 antialiased">
      <SiteHeader />

      <main className="flex-1">
        <section className="px-6 py-20 md:py-24 max-w-6xl mx-auto">
          <Reveal className="text-center mb-14">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-3">
              Moments together
            </p>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-stone-900 leading-tight">
              The Authentic Men gallery
            </h1>
            <p className="text-stone-400 mt-4 max-w-md mx-auto text-[15px]">
              Worship, fellowship, and life together — every photo from the brotherhood,
              in one place.
            </p>
          </Reveal>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-2xl bg-stone-100 animate-pulse" />
              ))}
            </div>
          ) : images.length === 0 ? (
            <p className="text-center text-stone-400 text-sm py-10">No photos yet — check back soon.</p>
          ) : (
            <Reveal delay={150}>
              <PhotoGallery images={images} />
            </Reveal>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
