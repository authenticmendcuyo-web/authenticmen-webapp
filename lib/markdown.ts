// Strips common markdown syntax for plain-text previews (list excerpts, admin
// card previews) where we don't want to render full markdown, just show clean text.
export function stripMarkdown(text: string): string {
  return text
    .replace(/^#{1,6}\s+/gm, '')          // headings
    .replace(/\*\*([^*]+)\*\*/g, '$1')    // bold
    .replace(/\*([^*]+)\*/g, '$1')        // italic
    .replace(/^[-*+]\s+/gm, '')           // bullet markers
    .replace(/^\d+\.\s+/gm, '')           // numbered list markers
    .replace(/\n+/g, ' ')                 // collapse line breaks
    .trim();
}
