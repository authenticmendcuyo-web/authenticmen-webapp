'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { dataLayer, type FellowshipEvent } from '@/lib/data';
import SiteHeader from '../../_components/SiteHeader';
import SiteFooter from '../../_components/SiteFooter';

function formatEventDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' });
}

type LoadState = 'loading' | 'found' | 'not-found';

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const [event, setEvent] = useState<FellowshipEvent | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('loading');

  useEffect(() => {
    dataLayer.getFellowshipEvent(params.id).then((e) => {
      setEvent(e);
      setLoadState(e ? 'found' : 'not-found');
    });
  }, [params.id]);

  if (loadState === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="w-6 h-6 rounded-full border-2 border-stone-300 border-t-stone-700 animate-spin" />
      </div>
    );
  }

  if (loadState === 'not-found' || !event) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 px-6">
        <div className="text-center max-w-sm">
          <h1 className="text-xl font-serif font-bold text-stone-900 mb-2">Event not found</h1>
          <p className="text-stone-400 text-sm mb-6">This event may have been removed or already happened.</p>
          <Link href="/" className="text-sm font-semibold text-dc hover:text-dc-dark transition-colors">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 antialiased">
      <SiteHeader />
      <main className="flex-1">
        <article className="px-6 py-16 md:py-20 max-w-3xl mx-auto">
          <Link href="/#gather" className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-stone-700 transition-colors mb-8">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
            </svg>
            Back to home
          </Link>

          {event.image_url && (
            <div className="relative w-full h-64 md:h-96 rounded-2xl overflow-hidden mb-8 bg-stone-100">
              <Image src={event.image_url} alt={event.name} fill className="object-cover" priority />
            </div>
          )}

          <p className="text-xs font-bold uppercase tracking-widest text-dc mb-4">
            {formatEventDate(event.date)}{event.time ? ` · ${event.time}` : ''}
          </p>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight mb-4">
            {event.name}
          </h1>
          {event.location && (
            <p className="text-sm text-stone-500 mb-6">{event.location}</p>
          )}
          {event.description && (
            <p className="text-stone-600 leading-relaxed whitespace-pre-line">{event.description}</p>
          )}

          <div className="mt-10 pt-8 border-t border-stone-200">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-dc hover:bg-dc-dark text-white font-semibold px-6 py-3.5 rounded-lg text-sm transition-colors"
            >
              Join Authentic Men
            </Link>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
