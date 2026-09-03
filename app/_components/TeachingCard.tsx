import Link from 'next/link';
import type { Teaching } from '@/lib/data';
import { formatTeachingDate, teachingExcerpt, readMinutes } from '@/lib/teachings';

export function TeachingCard({
  teaching: t,
  featured = false,
  dense = false,
}: {
  teaching: Teaching;
  featured?: boolean;
  dense?: boolean;
}) {
  return (
    <Link
      href={`/teachings/${t.id}`}
      className={`group relative flex flex-col overflow-hidden bg-white rounded-2xl border border-stone-100 hover:border-stone-200 hover:shadow-lg hover:shadow-stone-200/40 hover:-translate-y-0.5 transition-all duration-300 ${
        featured ? 'h-full p-8 sm:p-10' : dense ? 'h-68 p-6' : 'h-full p-6 sm:p-7'
      }`}
    >
      {/* Top accent — same language as the core-values cards */}
      <div className="absolute top-0 left-6 w-8 h-0.75 bg-gold/70 group-hover:w-14 transition-all duration-300" />

      <div className="flex items-center gap-2.5 mb-3">
        <span className="shrink-0 w-7 h-7 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center text-gold">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
          </svg>
        </span>
        <p className="text-xs font-semibold text-gray-500">
          {formatTeachingDate(t.teaching_date, 'short')}
          {t.speaker && <span> &middot; {t.speaker}</span>}
          {!dense && <span className="text-gray-400"> &middot; {readMinutes(t.summary)} min read</span>}
        </p>
      </div>

      {t.series && !dense && (
        <p className="text-[12.5px] italic text-gray-400 mb-2">
          {t.series}
          {t.series_order != null ? ` · Part ${t.series_order}` : ''}
        </p>
      )}

      <h3
        className={`font-serif font-bold text-gray-900 group-hover:text-dc transition-colors leading-snug mb-2.5 ${
          featured ? 'text-2xl sm:text-3xl' : dense ? 'text-lg line-clamp-2' : 'text-lg'
        }`}
      >
        {t.title}
      </h3>

      <p className={`text-gray-600 leading-relaxed text-sm line-clamp-3 ${featured ? 'text-[15px] line-clamp-4' : ''}`}>
        {teachingExcerpt(t.summary, featured ? 320 : 140)}
      </p>

      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-dc mt-auto pt-5">
        Read the recap
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5">
          <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
        </svg>
      </span>
    </Link>
  );
}
