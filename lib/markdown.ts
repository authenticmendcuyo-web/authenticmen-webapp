// Strips common markdown syntax for plain-text previews (list excerpts, admin
// card previews) where we don't want to render full markdown, just show clean text.
export function stripMarkdown(text: string): string {
  return text
    .replace(/^\s*([-*_]\s*){3,}$/gm, '')  // horizontal rules (---, * * *) — before italic eats them
    .replace(/^#{1,6}\s+/gm, '')          // headings
    .replace(/\*\*([^*]+)\*\*/g, '$1')    // bold
    .replace(/\*([^*]+)\*/g, '$1')        // italic
    .replace(/(^|\W)__([^_\n]+)__(?=\W|$)/g, '$1$2') // __bold__
    .replace(/(^|\W)_([^_\n]+)_(?=\W|$)/g, '$1$2')   // _italic_ (not snake_case words)
    .replace(/^[-*+]\s+/gm, '')           // bullet markers
    .replace(/^\d+\.\s+/gm, '')           // numbered list markers
    .replace(/\n+/g, ' ')                 // collapse line breaks
    .trim();
}
