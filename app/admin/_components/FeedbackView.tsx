'use client';

import { useState, useEffect } from 'react';
import { Check, Copy, Link as LinkIcon, Star, FileDown } from 'lucide-react';
import { dataLayer, type Role, type FeedbackFormWithCount, type FeedbackResponse } from '@/lib/data';
import { StatCard, FieldRow, inputCls } from './shared';
import { fmtDate, exportFeedbackPDF } from '../_lib';

// Read-only star row for displaying a rating.
function Stars({ rating, className = 'w-4 h-4' }: { rating: number | null; className?: string }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={rating != null ? `${rating} out of 5` : 'No rating'}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          strokeWidth={1.5}
          className={`${className} ${rating != null && rating >= s ? 'fill-amber-400 text-amber-400' : 'fill-stone-100 text-stone-200'}`}
        />
      ))}
    </div>
  );
}

function formLink(id: string) {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}/feedback/${id}`;
}

function CopyLinkRow({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(formLink(id));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex items-center gap-2 bg-stone-50 border border-stone-100 rounded-lg px-3 py-2">
      <LinkIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
      <span className="text-xs text-stone-500 truncate flex-1">{formLink(id)}</span>
      <button
        onClick={handleCopy}
        className="inline-flex items-center gap-1 text-xs font-medium text-gold-dark hover:text-gold transition-colors cursor-pointer shrink-0"
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

export function FeedbackView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';

  const [forms, setForms] = useState<FeedbackFormWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [responses, setResponses] = useState<FeedbackResponse[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);

  const [title, setTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setForms(await dataLayer.listFeedbackForms());
    setLoading(false);
  }

  async function loadResponses(formId: string) {
    setDetailLoading(true);
    setResponses(await dataLayer.listFeedbackResponses(formId));
    setDetailLoading(false);
  }

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (selectedFormId) loadResponses(selectedFormId);
    else setResponses([]);
  }, [selectedFormId]);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    await dataLayer.createFeedbackForm({ title: title.trim(), meetingDate: meetingDate || undefined });
    setTitle('');
    setMeetingDate('');
    setSaving(false);
    setShowNewForm(false);
    await load();
  }

  async function handleDelete(id: string) {
    await dataLayer.deleteFeedbackForm(id);
    if (selectedFormId === id) setSelectedFormId(null);
    await load();
  }

  // ── Detail view — a form's responses ────────────────────────────────────────

  if (selectedFormId) {
    const form = forms.find((f) => f.id === selectedFormId);
    const rated = responses.filter((r) => r.rating != null);
    const avg = rated.length ? rated.reduce((s, r) => s + (r.rating ?? 0), 0) / rated.length : 0;

    return (
      <div>
        <button
          onClick={() => setSelectedFormId(null)}
          className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-stone-700 transition-colors mb-6 cursor-pointer"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
          </svg>
          All forms
        </button>

        {form && (
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-serif font-bold text-stone-900">{form.title}</h2>
              {form.meeting_date && (
                <p className="text-sm text-stone-400 mt-0.5 mb-3">Meeting · {fmtDate(form.meeting_date)}</p>
              )}
              <div className={form.meeting_date ? '' : 'mt-3'}>
                <CopyLinkRow id={form.id} />
              </div>
            </div>
            <button
              onClick={() => exportFeedbackPDF(
                { title: form.title, meeting_date: form.meeting_date },
                responses,
              )}
              disabled={responses.length === 0}
              className="inline-flex items-center gap-1.5 text-sm border border-stone-200 hover:bg-stone-50 text-stone-600 px-3 py-2.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <FileDown className="w-4 h-4 text-stone-400" />
              Export PDF
            </button>
          </div>
        )}

        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <StatCard label="Responses" value={String(responses.length)} />
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 px-5 py-4">
            <p className="text-xs text-stone-400 mb-1">Average rating</p>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-serif font-bold text-stone-900 leading-none">
                {rated.length ? avg.toFixed(1) : '—'}
              </span>
              {rated.length > 0 && <Stars rating={Math.round(avg)} />}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 px-5 py-4 col-span-2 sm:col-span-1">
            <p className="text-xs text-stone-400 mb-2">Rating spread</p>
            {rated.length === 0 ? (
              <p className="text-sm text-stone-300">No ratings yet</p>
            ) : (
              <div className="space-y-1">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = rated.filter((r) => r.rating === star).length;
                  const pct = rated.length ? Math.round((count / rated.length) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-2">
                      <span className="text-[10px] text-stone-400 w-3 tabular-nums">{star}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-stone-100 overflow-hidden">
                        <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[10px] text-stone-400 w-4 text-right tabular-nums">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {detailLoading ? (
          <div className="text-sm text-stone-400 py-8 text-center">Loading…</div>
        ) : responses.length === 0 ? (
          <div className="text-center py-16 text-stone-400">
            <p className="text-sm">No responses yet.</p>
            <p className="text-xs mt-1">Share the link above to start collecting feedback.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {responses.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 px-5 py-4">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <p className="text-sm font-semibold text-stone-900 truncate">{r.name || 'Anonymous'}</p>
                    {r.rating != null && <Stars rating={r.rating} />}
                  </div>
                  <span className="text-xs text-stone-400 shrink-0">{fmtDate(r.created_at)}</span>
                </div>
                <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">{r.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── List view — all forms ────────────────────────────────────────────────────

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-stone-400">
          {forms.length} form{forms.length !== 1 ? 's' : ''}
        </p>
        {canWrite && (
          <button
            onClick={() => setShowNewForm(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold bg-gold text-stone-950 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            New form
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : forms.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <p className="text-sm">No feedback forms yet.</p>
          {canWrite && <p className="text-xs mt-1">Create one and share its link to start collecting feedback.</p>}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {forms.map((f) => (
            <div key={f.id} className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5">
              <button onClick={() => setSelectedFormId(f.id)} className="text-left w-full cursor-pointer">
                <p className="font-semibold text-stone-900 text-sm leading-snug mb-1">{f.title}</p>
                <p className="text-xs text-stone-400 mb-4">
                  {f.responseCount} response{f.responseCount !== 1 ? 's' : ''} &middot; {f.meeting_date ? `Meeting ${fmtDate(f.meeting_date)}` : fmtDate(f.created_at)}
                </p>
              </button>
              <CopyLinkRow id={f.id} />
              {canWrite && (
                <div className="flex items-center gap-3 pt-3 mt-1">
                  <button onClick={() => setSelectedFormId(f.id)} className="text-xs font-medium text-stone-500 hover:text-stone-900 transition-colors cursor-pointer">
                    View responses
                  </button>
                  <button onClick={() => handleDelete(f.id)} className="text-xs font-medium text-stone-300 hover:text-red-500 transition-colors cursor-pointer">
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showNewForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowNewForm(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5">
              <h3 className="font-serif font-bold text-stone-900 text-xl">New feedback form</h3>
              <p className="text-sm text-stone-400 mt-0.5">Give it a title, then share its link to collect responses</p>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <FieldRow label="Title" required>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. Men's Sport"
                  className={inputCls}
                  autoFocus
                />
              </FieldRow>
              <FieldRow label="Meeting date">
                <input
                  type="date"
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  className={inputCls}
                />
              </FieldRow>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 bg-gold text-stone-950 font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer">
                  {saving ? 'Creating…' : 'Create form'}
                </button>
                <button type="button" onClick={() => setShowNewForm(false)} className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
