export function formatAuthorName(author: string | null | undefined): string {
  if (author == null || author === '') return '';
  const idx = author.indexOf('(지은이)');
  if (idx >= 0) return author.slice(0, idx).trim();
  return author.trim();
}

export function formatComicAuthorName(author: string | null | undefined): string {
  if (author == null || author === '') return '';
  const s = author.trim();
  const idx그림 = s.indexOf('(그림)');
  const idx지은이 = s.indexOf('(지은이)');
  const endAfter그림 = idx그림 >= 0 ? idx그림 + '(그림)'.length : s.length;
  const endBefore지은이 = idx지은이 >= 0 ? idx지은이 : s.length;
  const cut = Math.min(endAfter그림, endBefore지은이);
  if (cut < s.length) return s.slice(0, cut).trim();
  return s;
}

export function formatPubDate(dateStr: string): string | null {
  if (dateStr && dateStr.length === 8 && !dateStr.includes('-')) {
    return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
  }
  return dateStr || null;
}

const HTML_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

export function toPlainText(raw: string | null | undefined): string {
  return (raw ?? '')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&(#\d{1,6}|#x[\da-f]{1,5}|[a-z]+);/gi, (match, entity: string) => {
      if (entity[0] !== '#') return HTML_ENTITIES[entity.toLowerCase()] ?? match;
      const isHex = entity[1].toLowerCase() === 'x';
      return String.fromCodePoint(parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10));
    });
}
