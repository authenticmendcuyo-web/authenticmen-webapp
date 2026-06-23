'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { dataLayer, type Project, type ProjectStatus } from '@/lib/data';
import SiteHeader from '../../_components/SiteHeader';
import SiteFooter from '../../_components/SiteFooter';

const STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: 'Planning',
  in_progress: 'In progress',
  completed: 'Completed',
};

const STATUS_PILL: Record<ProjectStatus, string> = {
  planning: 'bg-stone-100/10 text-white/60 ring-1 ring-white/10',
  in_progress: 'bg-dc/20 text-blue-200 ring-1 ring-dc/30',
  completed: 'bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-400/30',
};

const STATUS_BAR: Record<ProjectStatus, string> = {
  planning: 'bg-stone-400',
  in_progress: 'bg-dc',
  completed: 'bg-emerald-400',
};

function formatTargetDate(iso: string) {
  const [y, m] = iso.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' });
}

// Giving account for project contributions.
const PROJECT_ACCOUNT = {
  bank: 'FCMB',
  name: 'Dominion City Uyo Project',
  number: '4766801016',
};

type LoadState = 'loading' | 'found' | 'not-found';

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [copied, setCopied] = useState(false);

  async function copyAccountNumber() {
    try {
      await navigator.clipboard.writeText(PROJECT_ACCOUNT.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — number is still visible to copy manually */
    }
  }

  useEffect(() => {
    dataLayer.getProject(params.id).then(p => {
      setProject(p);
      setLoadState(p ? 'found' : 'not-found');
    });
  }, [params.id]);

  // ── Loading ───────────────────────────────────────────────────

  if (loadState === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="w-6 h-6 rounded-full border-2 border-stone-300 border-t-stone-700 animate-spin" />
      </div>
    );
  }

  // ── Not found ─────────────────────────────────────────────────

  if (loadState === 'not-found' || !project) {
    return (
      <div className="min-h-screen flex flex-col bg-stone-50">
        <SiteHeader />
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center max-w-sm">
            <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6 text-stone-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
              </svg>
            </div>
            <h1 className="text-xl font-serif font-bold text-stone-900 mb-2">Project not found</h1>
            <p className="text-stone-400 text-sm mb-6">This project may have been removed or the link is incorrect.</p>
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-dc hover:text-dc-dark transition-colors">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
              </svg>
              Back to home
            </Link>
          </div>
        </div>
        <SiteFooter />
      </div>
    );
  }

  // ── Detail ────────────────────────────────────────────────────

  const hasImage = Boolean(project.image_url);

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 antialiased">
      <SiteHeader />

      <main className="flex-1">

        {/* ── Hero — full-bleed if image exists, dark header otherwise ── */}
        {hasImage ? (
          <div className="relative w-full h-[55vh] md:h-[65vh] min-h-[360px] bg-stone-900">
            <Image
              src={project.image_url!}
              alt={project.name}
              fill
              priority
              className="object-cover"
            />
            {/* Dark gradient — only over the bottom band where text sits, so the rest of the image stays clear */}
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-stone-950/90 via-stone-950/40 to-transparent" />

            {/* Back link */}
            <div className="absolute top-6 left-6 z-10">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white transition-colors bg-white/10 backdrop-blur-sm border border-white/10 px-3 py-2 rounded-lg"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                  <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
                </svg>
                Back
              </Link>
            </div>

            {/* Hero text — bottom of image */}
            <div className="absolute inset-x-0 bottom-0 px-6 pb-10 max-w-3xl mx-auto w-full">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide mb-4 ${STATUS_PILL[project.status]}`}>
                {project.status === 'in_progress' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-300 animate-pulse" />
                )}
                {STATUS_LABELS[project.status]}
              </span>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-white leading-tight">
                {project.name}
              </h1>
              {project.target_date && (
                <p className="text-sm text-white/40 mt-2">Target: {formatTargetDate(project.target_date)}</p>
              )}
            </div>
          </div>
        ) : (
          /* No image — dark header band */
          <div className="relative bg-stone-950 px-6 pt-20 pb-12">
            <div className={`absolute top-0 left-0 right-0 h-0.5 ${STATUS_BAR[project.status]}`} />
            <div className="max-w-3xl mx-auto">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/40 hover:text-white/70 transition-colors mb-8"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                  <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
                </svg>
                Back
              </Link>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide mb-5 ${STATUS_PILL[project.status]}`}>
                {project.status === 'in_progress' && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-300 animate-pulse" />
                )}
                {STATUS_LABELS[project.status]}
              </span>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-white leading-tight">
                {project.name}
              </h1>
              {project.target_date && (
                <p className="text-sm text-white/30 mt-3">Target: {formatTargetDate(project.target_date)}</p>
              )}
            </div>
          </div>
        )}

        {/* ── Article body ──────────────────────────────────────── */}
        <article className="px-6 py-14 max-w-4xl mx-auto">

          {/* Description */}
          <div className="prose prose-stone prose-sm md:prose-base max-w-none mb-12">
            <p className="text-stone-600 leading-relaxed whitespace-pre-line text-[15px]">
              {project.description}
            </p>
          </div>

          {/* Giving account — contribute toward this project */}
          <div className="border-t border-stone-100 pt-10">
            <div className="relative overflow-hidden bg-stone-950 rounded-2xl p-7 sm:p-10">
              {/* Soft brass glow */}
              <div className="pointer-events-none absolute -top-24 -right-20 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl" />

              <div className="relative">
                <div className="flex items-center gap-2 mb-3">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-amber-400">
                    <path d="M1 4.25C1 3.56 1.56 3 2.25 3h15.5c.69 0 1.25.56 1.25 1.25v.5H1v-.5Z" />
                    <path fillRule="evenodd" d="M1 6.5h18v9.25c0 .69-.56 1.25-1.25 1.25H2.25C1.56 17 1 16.44 1 15.75V6.5Zm3.5 5.25a.75.75 0 0 0 0 1.5h4a.75.75 0 0 0 0-1.5h-4Z" clipRule="evenodd" />
                  </svg>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400/90">
                    Support this project
                  </p>
                </div>

                <h2 className="font-serif text-xl sm:text-2xl font-bold text-white mb-2.5">
                  Give toward this work
                </h2>
                <p className="text-white/40 text-sm mb-7 max-w-md leading-relaxed">
                  Your giving helps Authentic Men carry this project through to completion.
                  Make your contribution to the account below.
                </p>

                {/* Account details */}
                <div className="rounded-xl border border-white/10 bg-white/3 p-5 sm:p-6">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/30 mb-1.5">Bank</p>
                      <p className="text-white font-semibold text-[15px]">{PROJECT_ACCOUNT.bank}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/30 mb-1.5">Account name</p>
                      <p className="text-white font-semibold text-[15px] leading-snug">{PROJECT_ACCOUNT.name}</p>
                    </div>
                  </div>

                  <div className="mt-5 pt-5 border-t border-white/10 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/30 mb-1.5">Account number</p>
                      <p className="font-mono text-2xl sm:text-3xl tracking-[0.15em] text-white tabular-nums">
                        {PROJECT_ACCOUNT.number}
                      </p>
                    </div>
                    <button
                      onClick={copyAccountNumber}
                      aria-label="Copy account number"
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        copied
                          ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30'
                          : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                      }`}
                    >
                      {copied ? (
                        <>
                          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                            <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
                          </svg>
                          Copied
                        </>
                      ) : (
                        <>
                          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                            <path d="M7 3.5A1.5 1.5 0 0 1 8.5 2h3.879a1.5 1.5 0 0 1 1.06.44l3.122 3.12A1.5 1.5 0 0 1 17 6.622V12.5a1.5 1.5 0 0 1-1.5 1.5h-1v-3.379a3 3 0 0 0-.879-2.121L10.5 5.379A3 3 0 0 0 8.379 4.5H7v-1Z" />
                            <path d="M4.5 6A1.5 1.5 0 0 0 3 7.5v9A1.5 1.5 0 0 0 4.5 18h7a1.5 1.5 0 0 0 1.5-1.5v-5.879a1.5 1.5 0 0 0-.44-1.06L9.44 6.439A1.5 1.5 0 0 0 8.378 6H4.5Z" />
                          </svg>
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-white/25 text-xs mt-4">
                  Kindly use your name as the transfer reference so we can acknowledge your gift.
                </p>
              </div>
            </div>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}