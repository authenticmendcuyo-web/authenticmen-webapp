'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';

export default function ParallaxImage({
  src,
  alt,
  travel = 60,
}: {
  src: string;
  alt: string;
  travel?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const img = imgRef.current;
    if (!wrap || !img) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;
    function update() {
      const rect = wrap!.getBoundingClientRect();
      const vh = window.innerHeight;
      // -1 when section is centered above the fold, +1 when centered below
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      const offset = Math.max(-1, Math.min(1, progress)) * travel;
      img!.style.transform = `translate3d(0, ${offset}px, 0) scale(1.15)`;
      ticking = false;
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [travel]);

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden">
      <div ref={imgRef} className="absolute inset-0 will-change-transform scale-[1.15]">
        <Image src={src} alt={alt} fill priority={false} sizes="100vw" className="object-cover" />
      </div>
    </div>
  );
}
