'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Check, Copy, ExternalLink, LoaderCircle, RotateCw, Trash2 } from 'lucide-react';
import { dataLayer, type Role, type Sermon } from '@/lib/data';
import { FieldRow, inputCls, Pill } from './shared';
import { fmtDate } from '../_lib';
import { claudePrompt } from '@/lib/sermons/prompt';
import { sermonStage, fmtDuration, fmtSize } from './SermonsView';
import { SermonNuggetsPanel } from './SermonNuggetsPanel';

const POLL_MS = 10_000;

const card = 'bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5 sm:p-6';
const primaryBtn = 'inline-flex items-center justify-center gap-2 bg-gold text-stone-950 font-semibold px-4 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer';
const secondaryBtn = 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-stone-200 text-stone-600 text-sm hover:bg-stone-50 transition-colors disabled:opacity-60 cursor-pointer';

export function SermonDetailView({ sermonId, role }: { sermonId: string; role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';
  const router = useRouter();

  const [sermon, setSermon] = useState<Sermon | null>(null);
  const [loading, setLoading] = useState(true);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState<'transcribe' | 'save' | 'publish' | 'delete' | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<'transcript' | 'prompt' | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Editable draft — becomes the published Teaching
  const [title, setTitle] = useState('');
  const [preachedOn, setPreachedOn] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [summary, setSummary] = useState('');
  const [series, setSeries] = useState('');
  const [seriesOrder, setSeriesOrder] = useState('');
  const [summaryTab, setSummaryTab] = useState<'write' | 'preview'>('write');
  const [telegramLink, setTelegramLink] = useState('');
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const applySermon = useCallback((s: Sermon) => {
    setSermon(s);
    setTitle(s.title);
    setPreachedOn(s.preached_on);
    setSpeaker(s.speaker ?? '');
    setSummary(s.summary_draft ?? '');
  }, []);

  useEffect(() => {
    (async () => {
      const s = await dataLayer.getSermon(sermonId);
      if (s) {
        applySermon(s);
        dataLayer.getSermonAudioUrl(s.id).then(setAudioUrl).catch(() => null);
      }
      setLoading(false);
    })();
  }, [sermonId, applySermon]);

  // Poll the transcription service while a transcript is in progress. Only the
  // status/transcript fields are merged so in-progress edits aren't clobbered.
  useEffect(() => {
    if (!canWrite || sermon?.status !== 'transcribing') return;
    const timer = setInterval(async () => {
      try {
        const next = await dataLayer.refreshSermonTranscription(sermonId);
        if (next.status !== 'transcribing') setSermon((cur) => (cur ? { ...cur, ...pick(next) } : next));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not check transcription status.');
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [canWrite, sermon?.status, sermonId]);

  async function run<T>(kind: NonNullable<typeof busy>, fn: () => Promise<T>) {
    setBusy(kind);
    setError('');
    try {
      return await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      return null;
    } finally {
      setBusy(null);
    }
  }

  async function startTranscription() {
    const s = await run('transcribe', () => dataLayer.startSermonTranscription(sermonId));
    if (s) setSermon((cur) => (cur ? { ...cur, ...pick(s) } : s));
  }

  async function saveDraft() {
    const s = await run('save', () =>
      dataLayer.updateSermon(sermonId, {
        title: title.trim() || sermon!.title,
        preached_on: preachedOn,
        speaker: speaker.trim() || null,
        summary_draft: summary.trim() || null,
      })
    );
    if (s) {
      setSermon(s);
      setSavedAt(new Date().toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' }));
    }
  }

  async function publish() {
    if (!title.trim() || !preachedOn || !summary.trim()) return;
    await run('publish', async () => {
      await dataLayer.updateSermon(sermonId, {
        title: title.trim(), preached_on: preachedOn, speaker: speaker.trim() || null, summary_draft: summary.trim(),
      });
      const teaching = await dataLayer.publishSermon(sermonId, {
        title: title.trim(),
        teaching_date: preachedOn,
        speaker: speaker.trim() || null,
        summary: summary.trim(),
        recording_url: telegramLink.trim() || null,
        series: series.trim() || null,
        series_order: series.trim() && seriesOrder.trim() ? Number(seriesOrder) : null,
      });
      setSermon((cur) => (cur ? { ...cur, teaching_id: teaching.id, audio_path: null } : cur));
      setAudioUrl(null);
    });
  }

  async function handleDelete() {
    const ok = await run('delete', () => dataLayer.deleteSermon(sermonId));
    if (ok !== null) router.push('/admin/sermons');
  }

  async function copy(kind: 'transcript' | 'prompt') {
    if (!sermon?.transcript) return;
    const text = kind === 'prompt'
      ? claudePrompt({ ...sermon, title: title.trim() || sermon.title, speaker: speaker.trim() || null, preached_on: preachedOn })
      : sermon.transcript;
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 2500);
  }

  if (loading) return <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>;
  if (!sermon) {
    return (
      <div className="text-center py-16 text-stone-400">
        <p className="text-sm">This sermon doesn&rsquo;t exist or was deleted.</p>
        <Link href="/admin/sermons" className="text-sm text-gold-dark mt-2 inline-block">Back to sermons</Link>
      </div>
    );
  }

  const stage = sermonStage(sermon);
  const transcribed = sermon.status === 'transcribed';
  const published = !!sermon.teaching_id;

  return (
    <div className="space-y-5">
      <Link href="/admin/sermons" className="inline-flex items-center gap-1.5 text-sm text-stone-400 hover:text-stone-700 transition-colors">
        <ArrowLeft className="w-4 h-4" /> All sermons
      </Link>

      {/* ── Header + audio ── */}
      <div className={card}>
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <p className="text-xs text-stone-400 mb-1">
              {fmtDate(sermon.preached_on)}
              {sermon.speaker && <span> &middot; {sermon.speaker}</span>}
            </p>
            <h2 className="font-serif font-bold text-stone-900 text-xl leading-snug">{sermon.title}</h2>
            <p className="text-xs text-stone-400 mt-1">
              {[sermon.audio_name, fmtSize(sermon.audio_size), fmtDuration(sermon.duration_seconds)].filter(Boolean).join(' · ')}
            </p>
          </div>
          <Pill className={stage.pill}>{stage.label}</Pill>
        </div>
        {!sermon.audio_path ? (
          <p className="text-xs text-stone-400">
            Audio deleted after publishing to save storage &mdash; the original is in the church Telegram group.
          </p>
        ) : audioUrl ? (
          <audio controls preload="none" src={audioUrl} className="w-full" />
        ) : (
          <p className="text-xs text-stone-400">Loading audio…</p>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* ── Step 1: transcript ── */}
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-stone-400 mb-0.5">Step 1</p>
            <h3 className="font-semibold text-stone-900">Transcript</h3>
          </div>
          {transcribed && sermon.transcript && (
            <div className="flex gap-2">
              <button onClick={() => copy('transcript')} className={secondaryBtn}>
                {copied === 'transcript' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied === 'transcript' ? 'Copied' : 'Copy'}
              </button>
              <button onClick={() => setShowTranscript((v) => !v)} className={secondaryBtn}>
                {showTranscript ? 'Hide' : 'Show'} transcript
              </button>
            </div>
          )}
        </div>

        {(sermon.status === 'transcribing' || busy === 'transcribe') && (
          <p className="flex items-center gap-2 text-sm text-stone-500 mt-4">
            <LoaderCircle className="w-4 h-4 animate-spin text-sky-600" />
            Transcribing — usually about a minute for an hour-long message.
          </p>
        )}
        {(sermon.status === 'uploaded' || sermon.status === 'failed') && sermon.audio_path && busy !== 'transcribe' && (
          <div className="mt-4 space-y-3">
            {sermon.status === 'failed' && (
              <p className="text-sm text-red-600">Transcription failed: {sermon.error || 'unknown error'}</p>
            )}
            {canWrite && (
              <button onClick={startTranscription} disabled={busy !== null} className={primaryBtn}>
                <RotateCw className="w-4 h-4" />
                {sermon.status === 'failed' ? 'Try again' : 'Start transcription'}
              </button>
            )}
          </div>
        )}
        {transcribed && showTranscript && (
          <div className="mt-4 max-h-[28rem] overflow-y-auto rounded-xl bg-stone-50 border border-stone-100 p-4 text-sm leading-relaxed text-stone-700 whitespace-pre-line">
            {sermon.transcript}
          </div>
        )}
      </div>

      {/* ── Step 2: summary via claude.ai, review, publish ── */}
      {transcribed && (
        <div className={card}>
          <div className="mb-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-stone-400 mb-0.5">Step 2</p>
            <h3 className="font-semibold text-stone-900">Summary &mdash; draft in Claude, review, publish</h3>
          </div>

          {published ? (
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex flex-wrap items-center justify-between gap-3">
              <span>Published to /teachings. Further edits are made from the Teachings page.</span>
              <span className="flex gap-3">
                <Link href={`/teachings/${sermon.teaching_id}`} target="_blank" className="inline-flex items-center gap-1 font-semibold">
                  View <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <Link href="/admin/teachings" className="font-semibold">Edit in Teachings</Link>
              </span>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); publish(); }} className="space-y-4">
              {canWrite && (
                <div className="rounded-xl bg-stone-50 border border-stone-100 px-4 py-4 space-y-3">
                  <ol className="list-decimal pl-5 space-y-1 text-sm text-stone-600">
                    <li>Copy the transcript with the summary instructions.</li>
                    <li>Open Claude, paste, and send.</li>
                    <li>Use the copy button on Claude&rsquo;s reply and paste it into the summary box below.</li>
                  </ol>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => copy('prompt')} className={primaryBtn}>
                      {copied === 'prompt' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied === 'prompt' ? 'Copied — now open Claude' : 'Copy for Claude'}
                    </button>
                    <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
                      Open Claude <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <p className="text-xs text-amber-700">
                    Check names, scripture references and quotes against the audio before publishing &mdash; these are
                    published as the pastor&rsquo;s words.
                  </p>
                </div>
              )}

              <FieldRow label="Title" required>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required disabled={!canWrite} className={inputCls} />
              </FieldRow>
              <div className="grid grid-cols-2 gap-3">
                <FieldRow label="Teaching date" required>
                  <input type="date" value={preachedOn} onChange={(e) => setPreachedOn(e.target.value)} required disabled={!canWrite} className={inputCls} />
                </FieldRow>
                <FieldRow label="Speaker (optional)">
                  <input type="text" value={speaker} onChange={(e) => setSpeaker(e.target.value)} disabled={!canWrite} className={inputCls} />
                </FieldRow>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-stone-700">
                    Summary<span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="flex items-center gap-0.5 bg-stone-100 rounded-lg p-0.5">
                    {(['write', 'preview'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setSummaryTab(tab)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${summaryTab === tab ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>
                {summaryTab === 'write' ? (
                  <textarea
                    value={summary}
                    onChange={(e) => setSummary(stripCodeFence(e.target.value))}
                    required
                    rows={16}
                    disabled={!canWrite}
                    className={inputCls}
                    placeholder="Paste Claude's summary here, then read it through and correct anything it got wrong."
                  />
                ) : (
                  <div className={`${inputCls} max-h-[32rem] overflow-y-auto prose prose-stone prose-sm max-w-none`}>
                    {summary.trim() ? <ReactMarkdown>{summary}</ReactMarkdown> : <p className="text-stone-300 italic">Nothing to preview yet.</p>}
                  </div>
                )}
              </div>


              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <FieldRow label="Series (optional)">
                    <input type="text" value={series} onChange={(e) => setSeries(e.target.value)} disabled={!canWrite} className={inputCls} placeholder="e.g. Men of Purpose" />
                  </FieldRow>
                </div>
                <FieldRow label="Part #">
                  <input
                    type="number" min={1} value={seriesOrder} onChange={(e) => setSeriesOrder(e.target.value)}
                    disabled={!canWrite || !series.trim()}
                    className={`${inputCls} disabled:opacity-50 disabled:cursor-not-allowed`} placeholder="1"
                  />
                </FieldRow>
              </div>

              <FieldRow label="Telegram link (optional)">
                <input
                  type="url"
                  value={telegramLink}
                  onChange={(e) => setTelegramLink(e.target.value)}
                  disabled={!canWrite}
                  className={inputCls}
                  placeholder="https://t.me/…"
                />
                <p className="text-xs text-stone-400 mt-1.5">
                  In Telegram, right-click (or long-press) the audio message &rarr; Copy Message Link. The teaching page
                  shows a &ldquo;listen&rdquo; button that opens it.
                </p>
              </FieldRow>

              {canWrite && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button type="submit" disabled={busy !== null} className={primaryBtn}>
                    {busy === 'publish' ? 'Publishing…' : 'Publish to /teachings'}
                  </button>
                  <button type="button" onClick={saveDraft} disabled={busy !== null} className={secondaryBtn}>
                    {busy === 'save' ? 'Saving…' : 'Save draft'}
                  </button>
                  {savedAt && <span className="text-xs text-stone-400">Saved at {savedAt}</span>}
                </div>
              )}
              {canWrite && (
                <p className="text-xs text-stone-400 -mt-1">
                  Publishing deletes the uploaded audio to save storage. The transcript and summary are kept.
                </p>
              )}
            </form>
          )}
        </div>
      )}

      {transcribed && <SermonNuggetsPanel sermon={sermon} canWrite={canWrite} />}

      {canWrite && (
        <div className="flex justify-end">
          <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-300 hover:text-red-500 transition-colors cursor-pointer">
            <Trash2 className="w-3.5 h-3.5" /> Delete sermon &amp; audio
          </button>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setConfirmDelete(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-stone-900 text-lg mb-2">Delete this sermon?</h3>
            <p className="text-sm text-stone-500 leading-relaxed mb-6">
              The transcript{sermon.audio_path && ' and audio file'} for &ldquo;{sermon.title}&rdquo; will be removed.
              {published && ' The published teaching stays on /teachings.'} This can&rsquo;t be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={handleDelete} disabled={busy !== null} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer">
                {busy === 'delete' ? 'Deleting…' : 'Delete'}
              </button>
              <button type="button" onClick={() => setConfirmDelete(false)} className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Fields owned by the transcription step — safe to merge without touching edits.
function pick(s: Sermon): Partial<Sermon> {
  return {
    status: s.status, transcript: s.transcript, transcript_job_id: s.transcript_job_id,
    duration_seconds: s.duration_seconds, error: s.error,
  };
}

// If a whole ```markdown … ``` block gets pasted (rather than using Claude's
// copy button), keep just what's inside it.
function stripCodeFence(text: string) {
  const m = text.trim().match(/^```[a-z]*\n([\s\S]*?)\n```$/i);
  return m ? m[1] : text;
}
