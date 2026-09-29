import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { Sermon } from '@/lib/data/types';

// Server-side half of the sermon pipeline. Everything here holds secrets
// (service role, Groq key) and is only reachable through
// app/api/sermons/[id]/[step]/route.ts, which checks the caller first.

// ── Auth — verify the caller's own token; never trust a client-supplied role ────

export async function requireEditor(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) return null;
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  return profile?.role === 'coordinator' || profile?.role === 'super_admin' ? user : null;
}

export async function loadSermon(id: string) {
  const { data } = await supabaseAdmin.from('sermons').select('*').eq('id', id).single();
  return (data as Sermon | null) ?? null;
}

async function saveSermon(id: string, patch: Partial<Sermon>) {
  const { data, error } = await supabaseAdmin.from('sermons').update(patch).eq('id', id).select().single();
  if (error) throw new Error(error.message);
  return data as Sermon;
}

// ── Transcription — Groq (Whisper large-v3, free tier) ─────────────────────────
// Groq transcribes synchronously: one request, the transcript comes back in
// about a minute. We mark the sermon 'transcribing' first and stamp the start
// time in transcript_job_id, so if the request dies part-way the sermon doesn't
// stay stuck — refreshTranscription() marks it failed after a while.

const GROQ_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';
const STUCK_AFTER_MS = 10 * 60 * 1000;

// Helps Whisper spell names and church terms it would otherwise mishear.
const VOCAB_HINT =
  'A sermon preached at Dominion City Church, Uyo, Akwa Ibom, Nigeria, to the Authentic Men fellowship. ' +
  'Scripture references such as Ezekiel 22:30 and 1 Corinthians 13:11.';

type GroqSegment = { start: number; end: number; text: string };

export async function startTranscription(sermon: Sermon) {
  if (!sermon.audio_path) throw new Error('The audio for this sermon has been deleted.');
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error('GROQ_API_KEY is not set on the server.');

  const { data: signed, error } = await supabaseAdmin.storage
    .from('sermon-audio')
    .createSignedUrl(sermon.audio_path, 60 * 60);
  if (error || !signed) throw new Error(error?.message || 'Could not read the audio file.');

  await saveSermon(sermon.id, {
    status: 'transcribing',
    transcript_job_id: `groq:${new Date().toISOString()}`,
    error: null,
  });

  try {
    const form = new FormData();
    form.append('url', signed.signedUrl);
    form.append('model', 'whisper-large-v3');
    form.append('language', 'en');
    form.append('response_format', 'verbose_json');
    form.append('prompt', VOCAB_HINT);

    const res = await fetch(GROQ_URL, { method: 'POST', headers: { authorization: `Bearer ${key}` }, body: form });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        res.status === 413 ? 'The audio file is too large for the free transcription tier (25 MB).'
        : res.status === 429 ? 'Free transcription limit reached for now. Please try again in an hour.'
        : body?.error?.message || `Transcription service error (${res.status}).`
      );
    }

    return await saveSermon(sermon.id, {
      status: 'transcribed',
      transcript: toParagraphs(body.segments as GroqSegment[] | undefined, body.text ?? ''),
      duration_seconds: body.duration ? Math.round(body.duration) : null,
      error: null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Transcription failed.';
    await saveSermon(sermon.id, { status: 'failed', error: message });
    throw err;
  }
}

export async function refreshTranscription(sermon: Sermon) {
  if (sermon.status !== 'transcribing') return sermon;
  const startedAt = Date.parse(sermon.transcript_job_id?.replace(/^groq:/, '') ?? '');
  if (Number.isNaN(startedAt) || Date.now() - startedAt > STUCK_AFTER_MS) {
    return saveSermon(sermon.id, { status: 'failed', error: 'Transcription did not finish. Please try again.' });
  }
  return sermon;
}

// Whisper returns one long string plus timed segments. Start a new paragraph at
// a natural pause, or when a paragraph gets long, so the transcript is readable.
function toParagraphs(segments: GroqSegment[] | undefined, fallback: string) {
  if (!segments?.length) return fallback.trim();
  const paragraphs: string[] = [];
  let current = '';
  segments.forEach((seg, i) => {
    current += (current ? ' ' : '') + seg.text.trim();
    const next = segments[i + 1];
    const pause = next ? next.start - seg.end : Infinity;
    if ((pause > 1.5 && current.length > 200) || current.length > 900 || !next) {
      paragraphs.push(current);
      current = '';
    }
  });
  return paragraphs.join('\n\n');
}
