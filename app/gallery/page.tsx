'use client';

import { useEffect, useMemo, useState } from 'react';
import { dataLayer, type GalleryPhoto } from '@/lib/data';
import SiteHeader from "../_components/SiteHeader";
import SiteFooter from "../_components/SiteFooter";
import PageHero from "../_components/PageHero";
import PhotoGallery from "../_components/PhotoGallery";
import Reveal from "../_components/Reveal";

const PAGE_SIZE = 24;

export default function GalleryPage() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    dataLayer.listGalleryPhotos().then(setPhotos).finally(() => setLoading(false));
  }, []);

  const images = useMemo(() => photos.map((p) => ({ src: p.url, alt: p.alt })), [photos]);
  const totalPages = Math.max(1, Math.ceil(images.length / PAGE_SIZE));
  const pageImages = images.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function goToPage(n: number) {
    setPage(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-gray-900 antialiased">
      <SiteHeader />

      <main className="flex-1">
        <PageHero
          eyebrow="Moments together"
          title="The Authentic Men gallery."
          subtitle="Worship, fellowship, and life together — every photo from the brotherhood, in one place."
          image="/authenticmen19.jpg"
          imageAlt="Authentic Men gathered together in worship"
        />

        <section className="px-6 py-16 md:py-20 max-w-6xl mx-auto">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-2xl bg-stone-100 animate-pulse" />
              ))}
            </div>
          ) : images.length === 0 ? (
            <p className="text-center text-gray-600 text-sm py-10">No photos yet — check back soon.</p>
          ) : (
            <>
              <Reveal delay={150}>
                <PhotoGallery key={page} images={pageImages} />
              </Reveal>

              {totalPages > 1 && (
                <nav className="flex items-center justify-center gap-2 mt-12" aria-label="Gallery pagination">
                  <button
                    type="button"
                    onClick={() => goToPage(page - 1)}
                    disabled={page === 1}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-stone-200 text-gray-500 hover:border-stone-300 hover:text-gray-900 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    aria-label="Previous page"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                      <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 0 1 0 1.06L9.06 10l3.73 3.71a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
                    </svg>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => goToPage(n)}
                      aria-current={n === page ? 'page' : undefined}
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-full text-sm font-semibold transition-colors ${
                        n === page
                          ? 'bg-gold text-stone-950'
                          : 'text-gray-500 hover:bg-stone-100 hover:text-gray-900'
                      }`}
                    >
                      {n}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => goToPage(page + 1)}
                    disabled={page === totalPages}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-stone-200 text-gray-500 hover:border-stone-300 hover:text-gray-900 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    aria-label="Next page"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                      <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 0-1.06L10.94 10 7.21 6.29a.75.75 0 1 1 1.06-1.06l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0Z" clipRule="evenodd" />
                    </svg>
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
