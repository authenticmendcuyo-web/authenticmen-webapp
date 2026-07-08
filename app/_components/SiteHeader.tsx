'use client';

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

// `overlay` = true for the landing page hero — starts transparent over the hero
// image, then becomes a solid sticky bar once the page scrolls past it.
// `overlay` = false for plain content pages — always a solid sticky bar.
export default function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(!overlay);

  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overlay]);

  const solid = !overlay || scrolled;

  return (
    <>
      <header
        className={[
          'fixed top-0 left-0 right-0 z-30 px-6 py-5 transition-[background-color,box-shadow,border-color] duration-300',
          solid
            ? 'bg-stone-950/95 backdrop-blur-sm border-b border-white/[0.06] shadow-lg shadow-black/10'
            : 'bg-transparent border-b border-transparent',
        ].join(' ')}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/dclogo.png" alt="Dominion City" width={36} height={36} className="object-contain" />
            <div className="leading-none">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/40 mb-0.5">
                Dominion City Uyo
              </p>
              <span className="text-sm font-serif font-bold text-white">Authentic Men</span>
            </div>
          </Link>
          <div className="flex items-center gap-5">
            <Link
              href="/teachings"
              className="hidden sm:inline-flex text-xs font-semibold text-white/70 hover:text-white transition-colors"
            >
              Teachings
            </Link>
            <Link
              href="/gallery"
              className="hidden sm:inline-flex text-xs font-semibold text-white/70 hover:text-white transition-colors"
            >
              Gallery
            </Link>
            <Link
              href="/register"
              className="hidden sm:inline-flex cursor-pointer items-center gap-2 text-xs font-semibold bg-dc hover:bg-dc-dark text-white px-4 py-2.5 rounded-lg transition-colors"
            >
              Join the register
            </Link>
          </div>
        </div>
      </header>

      {/* Reserves the header's flow space on non-overlay pages, since the header
          itself is always position:fixed (needed for the landing page's scroll-to-solid transition). */}
      {!overlay && <div className="h-20" aria-hidden />}
    </>
  );
}
