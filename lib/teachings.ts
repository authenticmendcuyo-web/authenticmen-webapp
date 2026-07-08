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
  return plain.slice(0, max).trimEnd() + '…';
}

export function readMinutes(text: string) {
  const words = stripMarkdown(text).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
