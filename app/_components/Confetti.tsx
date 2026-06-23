'use client';

import { useMemo, type CSSProperties } from 'react';

// Brand-ish palette: dc blue, brass/gold, emerald, sky, warm stone.
const COLORS = ['#1e40af', '#f59e0b', '#fbbf24', '#10b981', '#0ea5e9', '#d6d3d1'];

/**
 * A one-shot confetti burst — a rain of small cards that fall once and fade.
 * Fixed, full-screen, non-interactive. Hidden for users who prefer reduced motion.
 */
export default function Confetti({ count = 60 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,            // %
        delay: Math.random() * 0.5,           // s
        duration: 2.6 + Math.random() * 2.2,  // s
        size: 6 + Math.random() * 7,          // px
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotate: Math.random() * 720 - 360,    // deg
        drift: (Math.random() - 0.5) * 160,   // px horizontal
        rounded: Math.random() > 0.55,        // dots vs cards
      })),
    [count],
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden motion-reduce:hidden" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          style={
            {
              position: 'absolute',
              top: '-6%',
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 1.5,
              backgroundColor: p.color,
              borderRadius: p.rounded ? '9999px' : '2px',
              opacity: 0,
              willChange: 'transform, opacity',
              '--drift': `${p.drift}px`,
              '--rot': `${p.rotate}deg`,
              animation: `confetti-fall ${p.duration}s cubic-bezier(0.2,0.6,0.4,1) ${p.delay}s forwards`,
            } as CSSProperties
          }
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          0%   { transform: translate(0, -10vh) rotate(0deg);            opacity: 1; }
          85%  { opacity: 1; }
          100% { transform: translate(var(--drift), 108vh) rotate(var(--rot)); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
