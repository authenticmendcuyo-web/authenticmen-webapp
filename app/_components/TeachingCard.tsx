import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import type { Teaching } from '@/lib/data';
import { formatTeachingDate, teachingExcerpt, readMinutes } from '@/lib/teachings';

export function TeachingCard({ teaching: t, featured = false }: { teaching: Teaching; featured?: boolean }) {
  return (
    <Link
      href={`/teachings/${t.id}`}
      className={`group flex flex-col h-full bg-white rounded-2xl border border-stone-100 hover:border-stone-200 hover:shadow-lg hover:shadow-stone-200/40 transition-all duration-300 ${
        featured ? 'p-8 sm:p-10' : 'p-6 sm:p-7'
      }`}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className={`shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center ${featured ? 'w-11 h-11' : 'w-9 h-9'}`}>
          <BookOpen className={featured ? 'w-5 h-5' : 'w-4 h-4'} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-stone-500 truncate">
            {formatTeachingDate(t.teaching_date, 'short')}
            {t.speaker && <span className="text-stone-400"> &middot; {t.speaker}</span>}
          </p>
          <p className="text-[11px] text-stone-400">{readMinutes(t.summary)} min read</p>
        </div>
      </div>

      {t.series && (
        <span className="inline-flex items-center self-start text-[10px] font-semibold uppercase tracking-wide text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full mb-2">
          {t.series}{t.series_order != null ? ` · Part ${t.series_order}` : ''}
        </span>
      )}

      <h3 className={`font-serif font-bold text-stone-900 group-hover:text-dc transition-colors leading-snug mb-2.5 ${featured ? 'text-2xl sm:text-3xl' : 'text-lg'}`}>
        {t.title}
      </h3>

      <p className={`text-stone-500 leading-relaxed ${featured ? 'text-[15px] line-clamp-4' : 'text-sm line-clamp-3'}`}>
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
