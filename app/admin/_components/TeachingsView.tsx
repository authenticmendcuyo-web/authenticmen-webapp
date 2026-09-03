'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import TurndownService from 'turndown';
import { dataLayer, type Role, type Teaching } from '@/lib/data';
import { stripMarkdown } from '@/lib/markdown';
import { FieldRow, inputCls, Pagination } from './shared';
import { fmtDate } from '../_lib';

const turndown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });
const PAGE_SIZE = 9;

export function TeachingsView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';

  const [teachings, setTeachings] = useState<Teaching[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Teaching | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Teaching | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [page, setPage] = useState(1);

  const [title, setTitle] = useState('');
  const [teachingDate, setTeachingDate] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [summary, setSummary] = useState('');
  const [recordingUrl, setRecordingUrl] = useState('');
  const [series, setSeries] = useState('');
  const [seriesOrder, setSeriesOrder] = useState('');
  const [saving, setSaving] = useState(false);
  const [summaryTab, setSummaryTab] = useState<'write' | 'preview'>('write');
  const summaryRef = useRef<HTMLTextAreaElement>(null);

  // Rich text (e.g. copied from a doc or a chat app) carries a text/html clipboard
  // payload — convert that to markdown so bold/bullets/paragraphs survive the paste
  // instead of collapsing to unformatted plain text.
  function handleSummaryPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const html = e.clipboardData.getData('text/html');
    if (!html) return;
    e.preventDefault();
    const markdown = turndown.turndown(html).trim();
    const el = summaryRef.current;
    const start = el?.selectionStart ?? summary.length;
    const end = el?.selectionEnd ?? summary.length;
    setSummary(summary.slice(0, start) + markdown + summary.slice(end));
  }

  async function load() {
    setLoading(true);
    setTeachings(await dataLayer.listTeachings());
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setEditing(null);
    setTitle(''); setTeachingDate(new Date().toISOString().split('T')[0]);
    setSpeaker(''); setSummary(''); setRecordingUrl(''); setSummaryTab('write');
    setSeries(''); setSeriesOrder('');
    setShowForm(true);
  }

  function openEdit(t: Teaching) {
    setEditing(t);
    setTitle(t.title); setTeachingDate(t.teaching_date);
    setSpeaker(t.speaker ?? ''); setSummary(t.summary); setRecordingUrl(t.recording_url ?? ''); setSummaryTab('write');
    setSeries(t.series ?? ''); setSeriesOrder(t.series_order != null ? String(t.series_order) : '');
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim() || !teachingDate || !summary.trim()) return;
    setSaving(true);
    const input = {
      title: title.trim(),
      teaching_date: teachingDate,
      speaker: speaker.trim() || null,
      summary: summary.trim(),
      recording_url: recordingUrl.trim() || null,
      series: series.trim() || null,
      series_order: series.trim() && seriesOrder.trim() ? Number(seriesOrder) : null,
    };
    if (editing) {
      await dataLayer.updateTeaching(editing.id, input);
    } else {
      await dataLayer.createTeaching(input);
    }
    setSaving(false);
    setShowForm(false);
    await load();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    await dataLayer.deleteTeaching(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
    await load();
  }

  const pageCount = Math.max(1, Math.ceil(teachings.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = teachings.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const firstRow = teachings.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const lastRow = Math.min(safePage * PAGE_SIZE, teachings.length);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-stone-400">
          {teachings.length} teaching{teachings.length !== 1 ? 's' : ''} &middot; shown publicly at /teachings
        </p>
        {canWrite && (
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 text-sm font-semibold bg-gold text-stone-950 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            New teaching
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : teachings.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <p className="text-sm">No teachings posted yet.</p>
          {canWrite && <p className="text-xs mt-1">Add one to publish it at /teachings.</p>}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 p-4">
            {pageRows.map((t) => (
              <div key={t.id} className="flex flex-col bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5 h-full">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="text-xs text-stone-400 min-w-0">
                    {fmtDate(t.teaching_date)}
                    {t.speaker && <span> &middot; {t.speaker}</span>}
                  </p>
                  <Link href={`/teachings/${t.id}`} target="_blank" className="shrink-0 text-xs text-stone-400 hover:text-gold-dark transition-colors">
                    View
                  </Link>
                </div>
                {t.series && (
                  <span className="inline-flex items-center self-start text-[10px] font-semibold uppercase tracking-wide text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full mb-1.5">
                    {t.series}{t.series_order != null ? ` · Part ${t.series_order}` : ''}
                  </span>
                )}
                <p className="font-semibold text-stone-900 text-sm leading-snug mb-2">{t.title}</p>
                <p className="text-xs text-stone-400 leading-relaxed mb-4 line-clamp-3 flex-1">{stripMarkdown(t.summary)}</p>
                {canWrite && (
                  <div className="flex items-center gap-3 pt-3 border-t border-stone-100">
                    <button onClick={() => openEdit(t)} className="text-xs font-medium text-stone-500 hover:text-stone-900 transition-colors cursor-pointer">
                      Edit
                    </button>
                    <button onClick={() => setDeleteTarget(t)} className="text-xs font-medium text-stone-300 hover:text-red-500 transition-colors cursor-pointer">
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <Pagination
            page={safePage}
            pageCount={pageCount}
            onPageChange={setPage}
            firstRow={firstRow}
            lastRow={lastRow}
            totalCount={teachings.length}
          />
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5">
              <h3 className="font-serif font-bold text-stone-900 text-xl">{editing ? 'Edit teaching' : 'New teaching'}</h3>
              <p className="text-sm text-stone-400 mt-0.5">Shown publicly at /teachings — no sign-in required to read</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <FieldRow label="Title" required>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className={inputCls} autoFocus placeholder="e.g. Walking in Purpose" />
              </FieldRow>
              <div className="grid grid-cols-2 gap-3">
                <FieldRow label="Teaching date" required>
                  <input type="date" value={teachingDate} onChange={(e) => setTeachingDate(e.target.value)} required className={inputCls} />
                </FieldRow>
                <FieldRow label="Speaker (optional)">
                  <input type="text" value={speaker} onChange={(e) => setSpeaker(e.target.value)} className={inputCls} placeholder="e.g. Pastor Igwe" />
                </FieldRow>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-stone-700">
                    Summary<span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="flex items-center gap-0.5 bg-stone-100 rounded-lg p-0.5">
                    <button
                      type="button"
                      onClick={() => setSummaryTab('write')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${summaryTab === 'write' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setSummaryTab('preview')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${summaryTab === 'preview' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                    >
                      Preview
                    </button>
                  </div>
                </div>
                {summaryTab === 'write' ? (
                  <textarea
                    ref={summaryRef}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    onPaste={handleSummaryPaste}
                    required
                    rows={8}
                    className={inputCls}
                    placeholder="Paste the summarized teaching here — skip greetings, prayer, and small talk."
                  />
                ) : (
                  <div className={`${inputCls} h-54 overflow-y-auto prose prose-stone prose-sm max-w-none`}>
                    {summary.trim() ? (
                      <ReactMarkdown>{summary}</ReactMarkdown>
                    ) : (
                      <p className="text-stone-300 italic">Nothing to preview yet.</p>
                    )}
                  </div>
                )}
                <p className="text-xs text-stone-400 mt-1.5">
                  Pasting from a doc or chat app keeps bold/bullets/paragraphs automatically. To format by
                  hand, use **bold** or - bullets.
                </p>
              </div>
              <FieldRow label="Recording link (optional)">
                <input
                  type="url"
                  value={recordingUrl}
                  onChange={(e) => setRecordingUrl(e.target.value)}
                  className={inputCls}
                  placeholder="Zoom cloud recording share link"
                />
              </FieldRow>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <FieldRow label="Series (optional)">
                    <input
                      type="text"
                      value={series}
                      onChange={(e) => setSeries(e.target.value)}
                      className={inputCls}
                      placeholder="e.g. Men of Purpose"
                    />
                  </FieldRow>
                </div>
                <FieldRow label="Part #">
                  <input
                    type="number"
                    min={1}
                    value={seriesOrder}
                    onChange={(e) => setSeriesOrder(e.target.value)}
                    disabled={!series.trim()}
                    className={`${inputCls} disabled:opacity-50 disabled:cursor-not-allowed`}
                    placeholder="1"
                  />
                </FieldRow>
              </div>
              <p className="text-xs text-stone-400 -mt-2.5">
                Give multi-part teachings the same series name to group them together on /teachings.
              </p>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 bg-gold text-stone-950 font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer">
                  {saving ? 'Saving…' : 'Save'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-stone-900 text-lg mb-2">Delete this teaching?</h3>
            <p className="text-sm text-stone-500 leading-relaxed mb-6">
              &ldquo;{deleteTarget.title}&rdquo; will be removed from /teachings immediately. This can&rsquo;t be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
