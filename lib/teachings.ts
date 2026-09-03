import { stripMarkdown } from './markdown';

export function formatTeachingDate(iso: string, style: 'short' | 'long' = 'long') {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return style === 'long'
    ? date.toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })
    : date.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function teachingExcerpt(text: string, max: number) {
  const plain = stripMarkdown(text);
  if (plain.length <= max) return plain;

  const cut = plain.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  // Back up to the last full word, unless that throws away too much text
  const trimmed = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  // Strip any trailing whitespace/dashes/punctuation (possibly repeated —
  // dash, space, dash again) so the excerpt never ends "word —…"
  return trimmed.replace(/[\s,;:—–-]+$/, '') + '…';
}

export function readMinutes(text: string) {
  const words = stripMarkdown(text).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
