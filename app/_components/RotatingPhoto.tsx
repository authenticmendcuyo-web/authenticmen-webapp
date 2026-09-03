'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

type Photo = { src: string; alt: string };

export default function RotatingPhoto({
  photos,
  startIndex = 0,
  intervalMs = 5000,
  className = '',
  sizes,
}: {
  photos: Photo[];
  startIndex?: number;
  intervalMs?: number;
  className?: string;
  sizes?: string;
}) {
  const [index, setIndex] = useState(startIndex % photos.length);

  useEffect(() => {
    if (photos.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const id = setInterval(() => {
      setIndex((i) => (i + 1) % photos.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [photos.length, intervalMs]);

  return (
    <div className={`relative ${className}`}>
      {photos.map((p, i) => (
        <Image
          key={p.src}
          src={p.src}
          alt={p.alt}
          fill
          sizes={sizes}
          priority={i === startIndex % photos.length}
          className={`object-cover transition-opacity duration-1000 ease-in-out ${
            i === index ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
    </div>
  );
}
