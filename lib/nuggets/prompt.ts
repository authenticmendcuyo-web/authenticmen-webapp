import type { Nugget } from '@/lib/data/types';

// Weekday nuggets are drafted in claude.ai like the sermon summary: the admin
// copies this prompt, pastes Claude's JSON reply back, and edits before saving.

// Per message (sermon or teaching).
export const MAX_NUGGETS = 15;

const instructions = (count: number, from: string) => `From the ${from} below, pick up to ${count} short "nuggets" for the Authentic Men fellowship (Dominion City Church, Akwa Ibom) to share in our WhatsApp group. Give as many as the message genuinely supports — fewer strong ones beat padding.

Each nugget goes on a designed image card, so:
- Use the preacher's own words wherever possible. Tidy grammar and filler words, but do not change his meaning or add ideas he did not preach.
- Keep each quote to 25 words or fewer — one strong, memorable thought a man can carry through his day.
- Add the scripture reference he tied to that point, if there was one (e.g. "Ezekiel 22:30"); otherwise use null. Never invent a reference.
- Each nugget must stand on its own — it may be posted on any day, in any order. Cover different moments of the message; no two should make the same point.

Reply with only a JSON array in a code block, exactly like this:
[
  {"quote": "…", "scripture": "Book 1:2"},
  {"quote": "…", "scripture": null}
]`;

// Where nuggets come from: a sermon's transcript, or a published teaching's
// written summary.
export type NuggetSource = {
  kind: 'sermon' | 'teaching';
  id: string;
  title: string;
  speaker: string | null;
  text: string;      // transcript or summary
  date: string;      // preached / teaching date — nuggets start the Monday after
};

// `existing` = quotes already saved for this message, when adding more — Claude
// is asked not to repeat them.
export function nuggetsPrompt(
  source: Pick<NuggetSource, 'kind' | 'title' | 'speaker' | 'text'>,
  { count = MAX_NUGGETS, existing = [] }: { count?: number; existing?: string[] } = {}
) {
  const tag = source.kind === 'sermon' ? 'transcript' : 'summary';
  const from = source.kind === 'sermon' ? 'sermon transcript' : 'written summary of a teaching';
  const details = [`Message: ${source.title}`, source.speaker ? `Preacher: ${source.speaker}` : null].filter(Boolean).join('\n');
  const avoid = existing.length
    ? `\n\nWe already have these nuggets from this message. Do not repeat them or the same ideas — find different moments in the message:\n${existing.map((q) => `- ${q}`).join('\n')}`
    : '';
  return `${instructions(count, from)}${avoid}\n\n${details}\n\n<${tag}>\n${source.text}\n</${tag}>`;
}

// Accepts Claude's reply with or without the code fence or any text around it.
export function parseNuggets(reply: string, max = MAX_NUGGETS): { quote: string; scripture: string | null }[] {
  const start = reply.indexOf('['), end = reply.lastIndexOf(']');
  if (start === -1 || end <= start) throw new Error('Could not find the list of nuggets in that reply. Paste Claude’s whole answer.');
  let items: unknown;
  try {
    items = JSON.parse(reply.slice(start, end + 1));
  } catch {
    throw new Error('That reply isn’t in the expected format. Ask Claude to “reply with only the JSON array” and paste again.');
  }
  if (!Array.isArray(items)) throw new Error('Expected a list of nuggets.');
  const nuggets = items
    .map((it) => ({
      quote: String((it as { quote?: unknown })?.quote ?? '').trim(),
      scripture: (it as { scripture?: unknown })?.scripture ? String((it as { scripture: unknown }).scripture).trim() : null,
    }))
    .filter((n) => n.quote);
  if (nuggets.length === 0) throw new Error('No nuggets found in that reply.');
  return nuggets.slice(0, max);
}

// ── Dates ───────────────────────────────────────────────────────────────────────

// 'YYYY-MM-DD' → "Sun, 28 Sept", read as a local calendar date.
export function shortDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' });
}

// ── WhatsApp caption ────────────────────────────────────────────────────────────

// One caption for a post (one card or a few sent together). Links to the
// message's teaching page when it's published, so the men can read the
// highlights and see the rest of the nuggets.
export function nuggetCaption(
  day: Pick<Nugget, 'quote' | 'scripture' | 'speaker' | 'teaching_id'>[],
  siteUrl: string
) {
  const first = day[0];
  const speaker = first.speaker?.replace(/^(pastor|pst\.?|rev\.?|reverend)\s+/i, '').trim();
  const link = first.teaching_id ? `${siteUrl}/teachings/${first.teaching_id}` : `${siteUrl}/teachings`;
  const lines = [`*Today’s ${day.length > 1 ? 'nuggets' : 'nugget'}* · Authentic Men`, ''];
  for (const n of day) {
    lines.push(`“${n.quote}”`);
    if (n.scripture) lines.push(`📖 ${n.scripture}`);
    lines.push('');
  }
  if (speaker) lines.push(`— Pst. ${speaker}`, '');
  lines.push(
    first.teaching_id ? 'Read the highlights of the message and see all the nuggets:' : 'More in the resource center:',
    link
  );
  return lines.join('\n');
}
