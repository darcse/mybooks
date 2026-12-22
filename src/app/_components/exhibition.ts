export const EXHIBIT_SIZE = 4;

export interface ExhibitBook {
  id: number;
  title: string;
  author: string;
  coverUrl: string | null;
  category: string | null;
  format: string | null;
  publishDate: string | null;
  status: string | null;
  currentPage: number | null;
  totalPages: number | null;
}

export interface ExhibitionHeading {
  title: string;
  note: string;
  moreHref: string | null;
}

function hashKey(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

export function pickDailyIds(
  ownedIds: number[],
  coveredIds: number[],
  kstDate: string,
  size = EXHIBIT_SIZE,
): number[] {
  const covered = new Set(coveredIds);
  const rank = new Map(ownedIds.map((id) => [id, hashKey(`${kstDate}:${id}`)]));
  return [...new Set(ownedIds)]
    .sort(
      (a, b) =>
        Number(covered.has(b)) - Number(covered.has(a)) ||
        (rank.get(a) ?? 0) - (rank.get(b) ?? 0) ||
        b - a,
    )
    .slice(0, size);
}

export function fillCollection<T extends { id: number }>(
  first: T[],
  rest: T[],
  size = EXHIBIT_SIZE,
): T[] {
  const picked = first.slice(0, size);
  const seen = new Set(picked.map((book) => book.id));
  for (const book of rest) {
    if (picked.length >= size) break;
    if (seen.has(book.id)) continue;
    seen.add(book.id);
    picked.push(book);
  }
  return picked;
}

export function toSlots<T>(books: T[], size = EXHIBIT_SIZE): (T | null)[] {
  return Array.from({ length: size }, (_, i) => books[i] ?? null);
}

function formatKstMonthDay(kstDate: string): string {
  const [, month, day] = kstDate.split('-').map(Number);
  return `${month}월 ${day}일`;
}

export function readingHeading(readingCount: number): ExhibitionHeading {
  if (readingCount > EXHIBIT_SIZE) {
    return {
      title: '읽는 중',
      note: `${readingCount}권 중 ${EXHIBIT_SIZE}권 전시`,
      moreHref: '/books?status=읽는중',
    };
  }
  return { title: '읽는 중', note: `읽는 중 ${readingCount}권`, moreHref: null };
}

export function collectionHeading(readingCount: number, recentCount: number): ExhibitionHeading {
  const note =
    recentCount > 0
      ? `읽는 중 ${readingCount}권 · 최근 구입 ${recentCount}권`
      : `읽는 중 ${readingCount}권`;
  return { title: '나의 컬렉션', note, moreHref: null };
}

export function dailyHeading(kstDate: string): ExhibitionHeading {
  return { title: '오늘의 소장전', note: `${formatKstMonthDay(kstDate)}의 전시`, moreHref: null };
}

export function splitTitle(title: string): [string, string] {
  const match = title.match(/^(.+?) [-:] (.+)$/);
  return match ? [match[1], match[2]] : [title, ''];
}

export function readingProgress(book: ExhibitBook): number | null {
  if (book.status !== '읽는 중' || !book.totalPages || book.totalPages <= 0) return null;
  const ratio = ((book.currentPage ?? 0) / book.totalPages) * 100;
  return Math.min(100, Math.max(0, Math.round(ratio)));
}
