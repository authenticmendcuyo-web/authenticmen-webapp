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

// Pill styles — subtle, on-brand
const STATUS_PILL: Record<ProjectStatus, string> = {
  planning:    'bg-stone-100 text-stone-500',
  in_progress: 'bg-dc/8 text-dc',
  completed:   'bg-emerald-50 text-emerald-700',
};

// Thin accent bar at top of each card
const STATUS_BAR: Record<ProjectStatus, string> = {
  planning:    'bg-stone-200',
  in_progress: 'bg-dc',
  completed:   'bg-emerald-400',
};

function formatTargetDate(iso: string) {
  const [y, m] = iso.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });
}

// ── Project card ──────────────────────────────────────────────────────────────

function ProjectCard({ project: p, index }: { project: Project; index: number }) {
  return (
    <Reveal
      delay={index * 80}
      className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)] max-w-md"
    >
      <Link
        href={`/projects/${p.id}`}
        className="group bg-white border border-stone-100 rounded-2xl overflow-hidden hover:border-stone-200 hover:shadow-md transition-all duration-200 flex flex-col h-full w-full"
      >
        {/* Status accent bar */}
        <div className={`h-0.5 w-full ${STATUS_BAR[p.status]}`} />

        {/* Image — only if present */}
        {p.image_url && (
          <div className="relative w-full h-56 bg-stone-100 overflow-hidden">
            <Image
              src={p.image_url}
              alt={p.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Gradient fade into card body */}
            <div className="absolute inset-x-0 bottom-0 h-12" />
          </div>
        )}

        <div className="p-7 flex flex-col flex-1">
          {/* Status pill */}
          <span className={`inline-flex self-start items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide mb-4 ${STATUS_PILL[p.status]}`}>
            {p.status === 'in_progress' && (
              <span className="w-1.5 h-1.5 rounded-full bg-dc animate-pulse" />
            )}
            {STATUS_LABELS[p.status]}
          </span>

          {/* Title */}
          <h3 className="text-xl font-serif font-bold text-stone-900 leading-snug mb-2.5 group-hover:text-dc transition-colors">
            {p.name}
          </h3>

          {/* Description — clamped to 3 lines */}
          <p className="text-stone-400 text-[15px] leading-relaxed flex-1 line-clamp-3">
            {p.description}
          </p>

          {/* Footer row */}
          <div className="flex items-center justify-between mt-5 pt-4 border-t border-stone-50">
            {p.target_date ? (
              <p className="text-xs text-stone-300">
                Target: {formatTargetDate(p.target_date)}
              </p>
            ) : (
              <span />
            )}
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400 group-hover:text-dc transition-colors">
              View
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3 translate-x-0 group-hover:translate-x-0.5 transition-transform">
                <path fillRule="evenodd" d="M6.22 4.22a.75.75 0 0 1 1.06 0l3.25 3.25a.75.75 0 0 1 0 1.06L7.28 11.78a.75.75 0 0 1-1.06-1.06L8.94 8 6.22 5.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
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
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    dataLayer.listProjects().then(setProjects).finally(() => setLoading(false));
  }, []);

  if (!loading && projects.length === 0) return null;

  return (
    <section className="px-6 py-24 max-w-6xl mx-auto">
      <Reveal className="text-center mb-14">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-dc mb-3">
          What we&rsquo;re building
        </p>
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight">
          Ongoing projects
        </h2>
        <p className="text-stone-400 mt-4 max-w-md mx-auto text-[15px] leading-relaxed">
          Initiatives Authentic Men is currently running or building toward — because faith without works is incomplete.
        </p>
      </Reveal>

      {loading ? (
        <div className="flex flex-wrap justify-center gap-5">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)] max-w-md rounded-2xl overflow-hidden border border-stone-100">
              <div className="h-0.5 bg-stone-100" />
              <div className="h-56 bg-stone-100 animate-pulse" />
              <div className="p-7 space-y-3">
                <div className="h-3 w-20 bg-stone-100 rounded-full animate-pulse" />
                <div className="h-5 w-3/4 bg-stone-100 rounded-full animate-pulse" />
                <div className="h-3 w-full bg-stone-50 rounded-full animate-pulse" />
                <div className="h-3 w-2/3 bg-stone-50 rounded-full animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-5">
          {projects.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}