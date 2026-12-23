import type { Book } from './types';

export const getOwnershipStatus = (book: Book): '보유중' | '방출' => {
  if (book.ownership_status === '방출') return '방출';
  if (book.ownership_status === '보유중') return '보유중';
  if (book.format === '방출' || book.status === '방출') return '방출';
  return '보유중';
};

export const getReadingPercent = (book: Book): number | null => {
  if (!(book.total_pages > 0)) return null;
  const percent = Math.floor(((Number(book.current_page) || 0) / book.total_pages) * 100);
  return Math.min(100, Math.max(0, percent));
};
