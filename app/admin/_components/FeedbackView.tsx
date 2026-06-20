'use client';

import { useState, useEffect } from 'react';
import { Check, Copy, Link as LinkIcon } from 'lucide-react';
import { dataLayer, type Role, type FeedbackFormWithCount, type FeedbackResponse } from '@/lib/data';
import { StatCard, FieldRow, inputCls } from './shared';
import { fmtDate } from '../_lib';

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
        className="inline-flex items-center gap-1 text-xs font-medium text-dc hover:text-dc-dark transition-colors cursor-pointer shrink-0"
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
    await dataLayer.createFeedbackForm({ title: title.trim() });
    setTitle('');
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
          <div className="mb-6">
            <h2 className="text-xl font-serif font-bold text-stone-900 mb-3">{form.title}</h2>
            <CopyLinkRow id={form.id} />
          </div>
        )}

        <div className="mb-6">
          <StatCard label="Responses" value={String(responses.length)} />
        </div>

        {detailLoading ? (
          <div className="text-sm text-stone-400 py-8 text-center">Loading…</div>
        ) : responses.length === 0 ? (
          <div className="text-center py-16 text-stone-400">
            <p className="text-sm">No responses yet.</p>
            <p className="text-xs mt-1">Share the link above to start collecting feedback.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-stone-100 divide-y divide-stone-100">
            {responses.map((r) => (
              <div key={r.id} className="flex items-start justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-stone-900">{r.name || 'Anonymous'}</p>
                  <p className="text-sm text-stone-500 leading-relaxed mt-1">{r.message}</p>
                </div>
                <span className="text-xs text-stone-400 shrink-0">{fmtDate(r.created_at)}</span>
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
            className="inline-flex items-center gap-2 text-sm font-semibold bg-dc text-white px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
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
            <div key={f.id} className="bg-white rounded-xl border border-stone-100 p-5">
              <button onClick={() => setSelectedFormId(f.id)} className="text-left w-full cursor-pointer">
                <p className="font-semibold text-stone-900 text-sm leading-snug mb-1">{f.title}</p>
                <p className="text-xs text-stone-400 mb-4">
                  {f.responseCount} response{f.responseCount !== 1 ? 's' : ''} &middot; {fmtDate(f.created_at)}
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
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 bg-dc text-white font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer">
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
