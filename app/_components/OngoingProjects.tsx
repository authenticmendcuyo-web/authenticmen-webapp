'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { dataLayer, type Project, type ProjectStatus } from '@/lib/data';
import Reveal from './Reveal';

const STATUS_LABELS: Record<ProjectStatus, string> = {
  planning:    'Planning',
  in_progress: 'In progress',
  completed:   'Completed',
};

const STATUS_PILL: Record<ProjectStatus, string> = {
  planning:    'bg-stone-100 text-stone-500',
  in_progress: 'bg-dc/10 text-dc',
  completed:   'bg-emerald-50 text-emerald-700',
};

const STATUS_ACCENT: Record<ProjectStatus, string> = {
  planning:    'bg-stone-300',
  in_progress: 'bg-dc',
  completed:   'bg-emerald-400',
};

function formatTargetDate(iso: string) {
  const [y, m] = iso.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });
}

// ── Feature card — full-width horizontal layout for a single project ──────────

function FeatureCard({ project: p }: { project: Project }) {
  return (
    <Reveal>
      <Link
        href={`/projects/${p.id}`}
        className="group block bg-white border border-stone-100 rounded-2xl overflow-hidden hover:border-stone-200 hover:shadow-xl transition-all duration-300"
      >
        <div className="flex flex-col md:flex-row">
          {/* Left: image or accent panel */}
          <div className="relative w-full md:w-[55%] min-h-65 md:min-h-100 overflow-hidden bg-stone-900 shrink-0">
            {p.image_url ? (
              <>
                <Image
                  src={p.image_url}
                  alt={p.name}
                  fill
                  className="object-cover opacity-90 group-hover:opacity-100 transition-all duration-700 group-hover:scale-105"
                />
                {/* Edge fade on desktop */}
                <div className="absolute inset-y-0 right-0 w-24 bg-linear-to-r from-transparent to-white/5 hidden md:block" />
              </>
            ) : (
              /* Decorative panel when no image */
              <div className="absolute inset-0 bg-linear-to-br from-stone-800 to-stone-950 flex items-center justify-center">
                <div className="text-center">
                  <div className={`w-0.5 h-16 mx-auto mb-6 rounded-full ${STATUS_ACCENT[p.status]}`} />
                  <p className="text-white/35 text-[10px] uppercase tracking-[0.25em] font-bold">
                    {STATUS_LABELS[p.status]}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right: details */}
          <div className="flex flex-col justify-center px-8 py-10 md:px-10 md:py-12">
            {/* Status */}
            <span
              className={`inline-flex self-start items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wide mb-6 ${STATUS_PILL[p.status]}`}
            >
              {p.status === 'in_progress' && (
                <span className="w-1.5 h-1.5 rounded-full bg-dc animate-pulse" />
              )}
              {STATUS_LABELS[p.status]}
            </span>

            {/* Title */}
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 leading-tight mb-4 group-hover:text-dc transition-colors duration-200">
              {p.name}
            </h3>

            {/* Description — clamped, read more on detail screen */}
            <p className="text-stone-400 text-[15px] leading-relaxed line-clamp-10">
              {p.description}
            </p>

            {/* Target date */}
            {p.target_date && (
              <p className="text-xs text-stone-300 mt-6">
                Target &middot; {formatTargetDate(p.target_date)}
              </p>
            )}

            {/* CTA */}
            <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-stone-400 group-hover:text-dc transition-colors duration-200">
              <span>Read more</span>
              <svg
                viewBox="0 0 16 16"
                fill="currentColor"
                className="w-3.5 h-3.5 translate-x-0 group-hover:translate-x-1 transition-transform duration-200"
              >
                <path
                  fillRule="evenodd"
                  d="M6.22 4.22a.75.75 0 0 1 1.06 0l3.25 3.25a.75.75 0 0 1 0 1.06L7.28 11.78a.75.75 0 0 1-1.06-1.06L8.94 8 6.22 5.28a.75.75 0 0 1 0-1.06Z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

// ── Grid card — compact layout for 2+ projects ────────────────────────────────

function GridCard({ project: p, index }: { project: Project; index: number }) {
  return (
    <Reveal delay={index * 80}>
      <Link
        href={`/projects/${p.id}`}
        className="group flex flex-col bg-white border border-stone-100 rounded-2xl overflow-hidden hover:border-stone-200 hover:shadow-md transition-all duration-200 h-full"
      >
        {/* Top accent line */}
        <div className={`h-0.75 w-full ${STATUS_ACCENT[p.status]}`} />

        {/* Image */}
        {p.image_url && (
          <div className="relative w-full h-52 bg-stone-100 overflow-hidden">
            <Image
              src={p.image_url}
              alt={p.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}

        <div className="p-6 flex flex-col flex-1">
          <span
            className={`inline-flex self-start items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide mb-4 ${STATUS_PILL[p.status]}`}
          >
            {p.status === 'in_progress' && (
              <span className="w-1.5 h-1.5 rounded-full bg-dc animate-pulse" />
            )}
            {STATUS_LABELS[p.status]}
          </span>

          <h3 className="text-lg font-serif font-bold text-stone-900 leading-snug mb-2 group-hover:text-dc transition-colors">
            {p.name}
          </h3>

          <p className="text-stone-400 text-sm leading-relaxed line-clamp-3 flex-1">
            {p.description}
          </p>

          <div className="flex items-center justify-between mt-5 pt-4 border-t border-stone-50">
            {p.target_date ? (
              <p className="text-xs text-stone-300">{formatTargetDate(p.target_date)}</p>
            ) : (
              <span />
            )}
            <span className="flex items-center gap-1 text-xs font-semibold text-stone-400 group-hover:text-dc transition-colors">
              View
              <svg
                viewBox="0 0 16 16"
                fill="currentColor"
                className="w-3 h-3 group-hover:translate-x-0.5 transition-transform"
              >
                <path
                  fillRule="evenodd"
                  d="M6.22 4.22a.75.75 0 0 1 1.06 0l3.25 3.25a.75.75 0 0 1 0 1.06L7.28 11.78a.75.75 0 0 1-1.06-1.06L8.94 8 6.22 5.28a.75.75 0 0 1 0-1.06Z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────

export default function OngoingProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dataLayer.listProjects().then(setProjects).finally(() => setLoading(false));
  }, []);

  if (!loading && projects.length === 0) return null;

  const single = projects.length === 1;

  return (
    <section className="px-6 py-24 max-w-6xl mx-auto">
      <Reveal className="mb-12">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-3">
          What we&rsquo;re building
        </p>
        <div className="flex items-end gap-6">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight">
            Ongoing projects
          </h2>
          <div className="h-px flex-1 bg-stone-100 mb-2 hidden sm:block max-w-xs" />
        </div>
        <p className="text-stone-400 mt-4 text-[15px] leading-relaxed max-w-lg">
          Initiatives Authentic Men is currently running or building toward — because faith without works is incomplete.
        </p>
      </Reveal>

      {loading ? (
        /* Skeleton */
        <div className="h-96 rounded-2xl border border-stone-100 bg-stone-50 animate-pulse" />
      ) : single ? (
        /* One project: horizontal feature card */
        <FeatureCard project={projects[0]} />
      ) : (
        /* Multiple projects: grid */
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p, i) => (
            <GridCard key={p.id} project={p} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
