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
  planning:    'bg-stone-100 text-gray-600',
  in_progress: 'bg-dc/10 text-dc',
  completed:   'bg-emerald-50 text-emerald-700',
};

const STATUS_ACCENT: Record<ProjectStatus, string> = {
  planning:    'bg-stone-300',
  in_progress: 'bg-dc',
  completed:   'bg-emerald-400',
};

const STATUS_ORDER: Record<ProjectStatus, number> = {
  planning:    0,
  in_progress: 1,
  completed:   2,
};

const STAGES: ProjectStatus[] = ['planning', 'in_progress', 'completed'];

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
        className="group grid md:grid-cols-2 bg-white border border-stone-100 rounded-3xl overflow-hidden transition-all duration-300 hover:border-stone-200 hover:shadow-2xl hover:shadow-stone-900/10 hover:-translate-y-1"
      >
        {/* Photo */}
        <div className="relative min-h-72 md:min-h-full overflow-hidden bg-stone-900">
          {p.image_url ? (
            <Image
              src={p.image_url}
              alt={p.name}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            /* Decorative panel when no image */
            <div className="absolute inset-0 bg-linear-to-br from-stone-800 to-stone-950 flex items-center justify-center">
              <div className={`w-0.5 h-16 rounded-full ${STATUS_ACCENT[p.status]}`} />
            </div>
          )}
          {/* Faint navy wash — same treatment every other photo on the site
              carries, so this doesn't read as a raw, unedited snapshot next
              to everything else */}
          <div className="absolute inset-0 bg-[#0a0f2e]/10 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/55 via-stone-950/5 to-transparent" />

          {/* Status — a floating glass pill over the photo, same language as
              the hero's scripture card, instead of a flat gray badge */}
          <span className="absolute top-5 left-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-stone-950/70 backdrop-blur-md border border-white/10 text-white">
            <span
              className={`w-1.5 h-1.5 rounded-full ${STATUS_ACCENT[p.status]} ${
                p.status === 'in_progress' ? 'animate-pulse' : ''
              }`}
            />
            {STATUS_LABELS[p.status]}
          </span>
        </div>

        {/* Details */}
        <div className="flex flex-col justify-center px-8 py-10 md:px-12 md:py-12">
          <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 leading-tight mb-5 group-hover:text-dc transition-colors duration-200">
            {p.name}
          </h3>

          {/* Workflow stepper — where this project actually is, not just a
              label. Planning → In progress → Completed. */}
          <div className="flex items-center mb-6">
            {STAGES.map((s, i) => {
              const reached = STATUS_ORDER[p.status] >= STATUS_ORDER[s];
              return (
                <div key={s} className="flex items-center">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${reached ? 'bg-gold' : 'bg-stone-200'}`} />
                    <span className={`text-[10px] font-bold uppercase tracking-wide ${reached ? 'text-stone-700' : 'text-stone-300'}`}>
                      {STATUS_LABELS[s]}
                    </span>
                  </div>
                  {i < STAGES.length - 1 && (
                    <span className={`w-6 h-px mx-2.5 ${reached ? 'bg-gold/50' : 'bg-stone-100'}`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Description — a real teaser, not ten lines cut off mid-word */}
          <p className="text-gray-600 text-[15px] leading-relaxed line-clamp-4">
            {p.description}
          </p>

          {/* Target date */}
          {p.target_date && (
            <div className="flex items-center gap-2 mt-6 text-xs font-semibold text-gray-600">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5 shrink-0">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
              </svg>
              Target &middot; {formatTargetDate(p.target_date)}
            </div>
          )}

          {/* CTA — a real button, matching the gold pill CTAs used
              everywhere else on the site, not a faint text link */}
          <span className="mt-8 inline-flex items-center gap-2 w-fit bg-gold group-hover:bg-gold-dark text-stone-950 text-sm font-semibold px-5 py-3 rounded-full transition-colors duration-200">
            View this project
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
          </span>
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

          <h3 className="text-lg font-serif font-bold text-gray-900 leading-snug mb-2 group-hover:text-dc transition-colors">
            {p.name}
          </h3>

          <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 flex-1">
            {p.description}
          </p>

          <div className="flex items-center justify-between mt-5 pt-4 border-t border-stone-50">
            {p.target_date ? (
              <p className="text-xs text-stone-300">{formatTargetDate(p.target_date)}</p>
            ) : (
              <span />
            )}
            <span className="flex items-center gap-1 text-xs font-semibold text-gray-600 group-hover:text-dc transition-colors">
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
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold mb-3">
          What we&rsquo;re building
        </p>
        <div className="flex items-end gap-6">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 leading-tight">
            Ongoing projects
          </h2>
          <div className="h-px flex-1 bg-stone-100 mb-2 hidden sm:block max-w-xs" />
        </div>
        <p className="text-gray-600 mt-4 text-[15px] leading-relaxed max-w-lg">
          Initiatives Authentic Men is currently running or building toward. Faith without works is incomplete.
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
