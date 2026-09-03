'use client';

import { useEffect, useRef, useState } from 'react';

type Phase = 'typing' | 'pausing-full' | 'deleting' | 'pausing-empty';

export default function TypeText({
  text,
  speed = 35,
  deleteSpeed = 20,
  pauseFull = 2400,
  pauseEmpty = 500,
  startDelay = 300,
  className = '',
}: {
  text: string;
  speed?: number;
  deleteSpeed?: number;
  pauseFull?: number;
  pauseEmpty?: number;
  startDelay?: number;
  className?: string;
}) {
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<Phase | 'idle'>('idle');
  const reducedMotion = useRef(false);

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion.current) {
      setCount(text.length);
      return;
    }
    const kickoff = setTimeout(() => setPhase('typing'), startDelay);
    return () => clearTimeout(kickoff);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDelay, text]);

  useEffect(() => {
    if (reducedMotion.current || phase === 'idle') return;

    if (phase === 'typing') {
      if (count < text.length) {
        const id = setTimeout(() => setCount((c) => c + 1), speed);
        return () => clearTimeout(id);
      }
      setPhase('pausing-full');
      return;
    }
    if (phase === 'pausing-full') {
      const id = setTimeout(() => setPhase('deleting'), pauseFull);
      return () => clearTimeout(id);
    }
    if (phase === 'deleting') {
      if (count > 0) {
        const id = setTimeout(() => setCount((c) => c - 1), deleteSpeed);
        return () => clearTimeout(id);
      }
      setPhase('pausing-empty');
      return;
    }
    if (phase === 'pausing-empty') {
      const id = setTimeout(() => setPhase('typing'), pauseEmpty);
      return () => clearTimeout(id);
    }
  }, [phase, count, text.length, speed, deleteSpeed, pauseFull, pauseEmpty]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">
        {text.slice(0, count)}
        <span className="inline-block w-[2px] h-[0.85em] -mb-0.5 ml-0.5 bg-current motion-safe:animate-[blink_1s_step-end_infinite]" />
      </span>
    </span>
  );
}
