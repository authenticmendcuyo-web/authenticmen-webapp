import { requireEditor, loadSermon, startTranscription, refreshTranscription } from '@/lib/sermons/server';

// Transcribing an hour-long sermon takes up to a minute or so.
export const maxDuration = 300;

// POST /api/sermons/:id/transcribe | refresh — coordinator+ only.
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; step: string }> }
) {
  const { id, step } = await params;

  if (!(await requireEditor(request))) {
    return Response.json({ error: 'Not authorized.' }, { status: 401 });
  }
  const sermon = await loadSermon(id);
  if (!sermon) return Response.json({ error: 'Sermon not found.' }, { status: 404 });

  try {
    switch (step) {
      case 'transcribe':
        return Response.json(await startTranscription(sermon));
      case 'refresh':
        return Response.json(await refreshTranscription(sermon));
      default:
        return Response.json({ error: 'Unknown step.' }, { status: 404 });
    }
  } catch (err) {
    console.error(`sermons/${step} failed:`, err);
    return Response.json({ error: err instanceof Error ? err.message : 'Something went wrong.' }, { status: 500 });
  }
}
