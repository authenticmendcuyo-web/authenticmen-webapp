import type { Nugget, Sermon } from '@/lib/data/types';

// Weekday nuggets are drafted in claude.ai like the sermon summary: the admin
// copies this prompt, pastes Claude's JSON reply back, and edits before saving.

export const MAX_NUGGETS = 10;

const instructions = (count: number) => `From the sermon transcript below, pick up to ${count} short "nuggets" for the Authentic Men fellowship (Dominion City Church, Akwa Ibom) to share in our WhatsApp group, one each weekday (Monday to Friday). Give as many as the message genuinely supports — fewer strong ones beat padding.

Each nugget goes on a designed image card, so:
- Use the preacher's own words wherever possible. Tidy grammar and filler words, but do not change his meaning or add ideas he did not preach.
- Keep each quote to 25 words or fewer — one strong, memorable thought a man can carry through his day.
- Add the scripture reference he tied to that point, if there was one (e.g. "Ezekiel 22:30"); otherwise use null. Never invent a reference.
- Order them so they build: the first sets the theme, the last is a charge to act.

Reply with only a JSON array in a code block, exactly like this:
[
  {"quote": "…", "scripture": "Book 1:2"},
  {"quote": "…", "scripture": null}
]`;

// `existing` = quotes already saved for this sermon, when adding more — Claude
// is asked not to repeat them.
export function nuggetsPrompt(
  sermon: Pick<Sermon, 'title' | 'speaker' | 'transcript'>,
  { count = MAX_NUGGETS, existing = [] }: { count?: number; existing?: string[] } = {}
) {
  const details = [`Sermon: ${sermon.title}`, sermon.speaker ? `Preacher: ${sermon.speaker}` : null].filter(Boolean).join('\n');
  const avoid = existing.length
    ? `\n\nWe already have these nuggets from this sermon. Do not repeat them or the same ideas — find different moments in the message:\n${existing.map((q) => `- ${q}`).join('\n')}`
    : '';
  return `${instructions(count)}${avoid}\n\n${details}\n\n<transcript>\n${sermon.transcript ?? ''}\n</transcript>`;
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

// ── Dates — ISO 'YYYY-MM-DD' handled as local calendar dates ────────────────────

function toLocal(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function toIso(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function addDays(iso: string, days: number) {
  const d = toLocal(iso);
  d.setDate(d.getDate() + days);
  return toIso(d);
}

// The Monday after the sermon was preached (a Sunday sermon → the next day).
export function nextMonday(afterIso: string) {
  const d = toLocal(afterIso);
  d.setDate(d.getDate() + (((8 - d.getDay()) % 7) || 7));
  return toIso(d);
}

export function weekdayName(iso: string) {
  return toLocal(iso).toLocaleDateString('en-NG', { weekday: 'long' });
}

export function shortDate(iso: string) {
  return toLocal(iso).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function todayIso() {
  return toIso(new Date());
}

// `count` consecutive weekdays (Mon–Fri) starting from `startIso`, skipping weekends.
export function weekdaysFrom(startIso: string, count: number) {
  const days: string[] = [];
  for (let d = startIso; days.length < count; d = addDays(d, 1)) {
    const dow = toLocal(d).getDay();
    if (dow !== 0 && dow !== 6) days.push(d);
  }
  return days;
}

// ── WhatsApp caption ────────────────────────────────────────────────────────────

// One caption for a day's post (usually two cards). Links to the message's
// teaching page when it's published, so the men can read the highlights and
// see the rest of the nuggets.
export function nuggetCaption(
  day: Pick<Nugget, 'share_on' | 'quote' | 'scripture' | 'speaker' | 'teaching_id'>[],
  siteUrl: string
) {
  const first = day[0];
  const speaker = first.speaker?.replace(/^(pastor|pst\.?|rev\.?|reverend)\s+/i, '').trim();
  const link = first.teaching_id ? `${siteUrl}/teachings/${first.teaching_id}` : `${siteUrl}/teachings`;
  const lines = [`*${weekdayName(first.share_on)}’s ${day.length > 1 ? 'nuggets' : 'nugget'}* · Authentic Men`, ''];
  for (const n of day) {
    lines.push(`“${n.quote}”`);
    if (n.scripture) lines.push(`📖 ${n.scripture}`);
    lines.push('');
  }
  if (speaker) lines.push(`— Pst. ${speaker}`, '');
  lines.push(
    first.teaching_id ? 'Read the highlights of the message and see all the nuggets:' : 'More teachings:',
    link
  );
  return lines.join('\n');
}
