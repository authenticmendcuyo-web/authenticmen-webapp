import Link from 'next/link';
import type { Teaching } from '@/lib/data';
import { formatTeachingDate, teachingExcerpt, readMinutes } from '@/lib/teachings';

export function TeachingCard({
  teaching: t,
  featured = false,
  dense = false,
  tone = 'light',
}: {
  teaching: Teaching;
  featured?: boolean;
  dense?: boolean;
  // 'dark' sits on the navy landing-page sections: translucent glass instead
  // of a white card, so it reads as part of the section rather than on top of it
  tone?: 'light' | 'dark';
}) {
  const dark = tone === 'dark';
  return (
    <Link
      href={`/teachings/${t.id}`}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 ${
        dark
          ? 'bg-white/[0.04] border-white/10 backdrop-blur-sm hover:bg-white/[0.07] hover:border-gold/35 hover:shadow-xl hover:shadow-black/30'
          : 'bg-white border-stone-200/70 shadow-[0_1px_2px_rgba(28,25,23,0.04)] hover:border-gold/40 hover:shadow-xl hover:shadow-stone-300/30'
      } ${
        featured ? 'h-full p-8 sm:p-10' : dense ? 'h-76 p-6' : 'h-full p-6 sm:p-7'
      }`}
    >
      {/* Top accent — same language as the core-values cards */}
      <div className="absolute top-0 left-6 w-8 h-0.5 bg-gold group-hover:w-16 transition-all duration-300" />
      {dark && (
        // Soft gold light from the top edge, strongest on hover
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-gold/[0.07] to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      )}

      {/* One quiet meta line: date and speaker, reading time pushed right */}
      <div className={`relative flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.14em] mb-4 ${dark ? 'text-white/45' : 'text-stone-400'}`}>
        <span className="truncate">
          {formatTeachingDate(t.teaching_date, 'short')}
          {t.speaker && <span className={dark ? 'text-gold/80' : 'text-gold-dark'}> &middot; {t.speaker}</span>}
        </span>
        {!dense && <span className="ml-auto shrink-0 normal-case tracking-normal font-medium">{readMinutes(t.summary)} min read</span>}
      </div>

      <h3
        className={`relative font-serif font-bold tracking-tight transition-colors leading-snug mb-3 ${
          dark ? 'text-white group-hover:text-gold' : 'text-stone-900 group-hover:text-dc'
        } ${featured ? 'text-2xl sm:text-3xl' : 'text-[19px] line-clamp-2'}`}
      >
        {t.title}
      </h3>

      <p className={`relative leading-relaxed ${dark ? 'text-white/55' : 'text-stone-500'} ${featured ? 'text-[15px] line-clamp-4' : 'text-sm line-clamp-3'}`}>
        {teachingExcerpt(t.summary, featured ? 320 : 140)}
      </p>

      <div className="relative mt-auto pt-5">
        <div className={`flex items-center justify-between pt-4 border-t ${dark ? 'border-white/10' : 'border-stone-100'}`}>
          <span className={`text-xs font-semibold ${dark ? 'text-gold' : 'text-dc'}`}>Read the recap</span>
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 group-hover:translate-x-0.5 ${
              dark ? 'bg-white/5 text-gold group-hover:bg-gold group-hover:text-[#0a0f2e]' : 'bg-stone-50 text-dc group-hover:bg-dc group-hover:text-white'
            }`}
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
              <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
