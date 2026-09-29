'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AudioLines, Upload } from 'lucide-react';
import { dataLayer, type Role, type Sermon } from '@/lib/data';
import { FieldRow, inputCls, Pill, usePaged } from './shared';
import { fmtDate, TODAY } from '../_lib';

// Groq's free transcription tier accepts files up to 25 MB (Supabase's free
// plan allows 50 MB uploads). Raise this if either plan is upgraded.
const MAX_AUDIO_MB = 25;

// ── Shared helpers (also used by SermonDetailView) ──────────────────────────────

export function sermonStage(s: Sermon): { label: string; pill: string } {
  if (s.teaching_id) return { label: 'Published', pill: 'bg-emerald-50 text-emerald-700' };
  if (s.status === 'failed') return { label: 'Failed', pill: 'bg-red-50 text-red-700' };
  if (s.status === 'transcribing') return { label: 'Transcribing…', pill: 'bg-sky-50 text-sky-700' };
  if (s.status === 'uploaded') return { label: 'Uploaded', pill: 'bg-stone-100 text-stone-600' };
  if (s.summary_draft) return { label: 'Draft ready', pill: 'bg-amber-50 text-amber-700' };
  return { label: 'Transcribed', pill: 'bg-sky-50 text-sky-700' };
}

export function fmtDuration(seconds: number | null) {
  if (!seconds) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h ? `${h} hr ${m} min` : `${m} min`;
}

export function fmtSize(bytes: number | null) {
  if (!bytes) return null;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ── List ────────────────────────────────────────────────────────────────────────

export function SermonsView({ role }: { role: Role }) {
  const canWrite = role === 'coordinator' || role === 'super_admin';
  const router = useRouter();

  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const { rows: pageRows, pager } = usePaged(sermons, 9);

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [preachedOn, setPreachedOn] = useState(TODAY);
  const [speaker, setSpeaker] = useState('');
  const [uploading, setUploading] = useState<'upload' | 'transcribe' | null>(null);
  const [uploadError, setUploadError] = useState('');

  async function load() {
    setLoading(true);
    let list = await dataLayer.listSermons();
    // Catch up on any transcriptions that finished while nobody was looking.
    if (canWrite && list.some((s) => s.status === 'transcribing')) {
      list = await Promise.all(
        list.map((s) => (s.status === 'transcribing' ? dataLayer.refreshSermonTranscription(s.id).catch(() => s) : s))
      );
    }
    setSermons(list);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openUpload() {
    setFile(null); setTitle(''); setPreachedOn(TODAY); setSpeaker(''); setUploadError('');
    setShowUpload(true);
  }

  function pickFile(f: File | null) {
    setFile(f);
    setUploadError('');
    if (f && f.size > MAX_AUDIO_MB * 1024 * 1024) {
      setUploadError(`This file is ${fmtSize(f.size)}. The limit is ${MAX_AUDIO_MB} MB — convert it to a smaller MP3 (mono, 32–48 kbps is plenty for speech) and try again.`);
    }
    // Suggest a title from the file name if the admin hasn't typed one
    if (f && !title.trim()) {
      setTitle(f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim());
    }
  }

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file || !title.trim() || !preachedOn || uploadError) return;
    setUploading('upload');
    try {
      const sermon = await dataLayer.uploadSermon(file, {
        title: title.trim(),
        preached_on: preachedOn,
        speaker: speaker.trim() || null,
      });
      // Transcribe straight away (about a minute); if it fails, the detail page
      // shows the error with a retry button.
      setUploading('transcribe');
      await dataLayer.startSermonTranscription(sermon.id).catch(() => null);
      router.push(`/admin/sermons/${sermon.id}`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
      setUploading(null);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6">
        <p className="text-sm text-stone-400">
          Upload the pastor&rsquo;s audio message from Telegram &rarr; transcript &rarr; summary in Claude &rarr; publish to /teachings
        </p>
        {canWrite && (
          <button
            onClick={openUpload}
            className="shrink-0 inline-flex items-center gap-2 text-sm font-semibold bg-gold text-stone-950 px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Upload sermon
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
      ) : sermons.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <AudioLines className="w-8 h-8 mx-auto mb-3 text-stone-300" />
          <p className="text-sm">No sermons uploaded yet.</p>
          {canWrite && <p className="text-xs mt-1">Download the audio from the church Telegram group, then upload it here.</p>}
        </div>
      ) : (
        <div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pageRows.map((s) => {
            const stage = sermonStage(s);
            return (
              <Link
                key={s.id}
                href={`/admin/sermons/${s.id}`}
                className="flex flex-col bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-5 hover:border-gold/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="text-xs text-stone-400 min-w-0">
                    {fmtDate(s.preached_on)}
                    {s.speaker && <span> &middot; {s.speaker}</span>}
                  </p>
                  <Pill className={stage.pill}>{stage.label}</Pill>
                </div>
                <p className="font-semibold text-stone-900 text-sm leading-snug mb-1">{s.title}</p>
                <p className="text-xs text-stone-400">
                  {[fmtDuration(s.duration_seconds), s.audio_name].filter(Boolean).join(' · ')}
                </p>
              </Link>
            );
          })}
        </div>
        {pager && <div className="mt-4">{pager}</div>}
        </div>
      )}

      {showUpload && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => !uploading && setShowUpload(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5">
              <h3 className="font-serif font-bold text-stone-900 text-xl">Upload sermon</h3>
              <p className="text-sm text-stone-400 mt-0.5">Transcription starts automatically once the upload finishes</p>
            </div>
            <form onSubmit={handleUpload} className="space-y-4">
              <FieldRow label="Audio file" required>
                <input
                  type="file"
                  accept="audio/*,.mp3,.m4a,.ogg,.oga,.opus,.wav,.aac"
                  onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                  required
                  disabled={!!uploading}
                  className={`${inputCls} file:mr-3 file:rounded-md file:border-0 file:bg-stone-100 file:px-3 file:py-1 file:text-sm file:font-medium file:text-stone-700`}
                />
                <p className="text-xs text-stone-400 mt-1.5">
                  MP3, M4A, OGG or WAV, up to {MAX_AUDIO_MB} MB.{file && ` Selected: ${fmtSize(file.size)}.`}
                </p>
              </FieldRow>
              <FieldRow label="Title" required>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required disabled={!!uploading} className={inputCls} placeholder="e.g. The Man God Is Looking For" />
              </FieldRow>
              <div className="grid grid-cols-2 gap-3">
                <FieldRow label="Preached on" required>
                  <input type="date" value={preachedOn} onChange={(e) => setPreachedOn(e.target.value)} required disabled={!!uploading} className={inputCls} />
                </FieldRow>
                <FieldRow label="Preacher (optional)">
                  <input type="text" value={speaker} onChange={(e) => setSpeaker(e.target.value)} disabled={!!uploading} className={inputCls} placeholder="e.g. Pastor Igwe" />
                </FieldRow>
              </div>
              {uploadError && <p className="text-sm text-red-600">{uploadError}</p>}
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={!!uploading || !!uploadError} className="flex-1 bg-gold text-stone-950 font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer">
                  {uploading === 'upload' ? 'Uploading… keep this page open'
                    : uploading === 'transcribe' ? 'Transcribing… about a minute'
                    : 'Upload & transcribe'}
                </button>
                <button type="button" disabled={!!uploading} onClick={() => setShowUpload(false)} className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors">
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
