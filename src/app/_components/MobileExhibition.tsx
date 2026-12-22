import { createClient, getCurrentUser } from '@/lib/supabase/server';
import { toKstDate } from '@/lib/date';
import { formatAuthorName, toPlainText } from '@/lib/format';
import {
  EXHIBIT_SIZE,
  collectionHeading,
  dailyHeading,
  fillCollection,
  pickDailyIds,
  readingHeading,
  toSlots,
  type ExhibitBook,
  type ExhibitionHeading,
} from './exhibition';
import { LAYOUT_DESKTOP, LAYOUT_MOBILE } from './mobileLayouts';
import { MovingLibrary } from './MovingLibrary';
import styles from './MovingLibrary.module.css';

const EXHIBIT_COLUMNS =
  'id,title,author,cover_image_url,category,format,publish_date,status,current_page,total_pages';

interface ExhibitRow {
  id: number;
  title: string | null;
  author: string | null;
  cover_image_url: string | null;
  category: string | null;
  format: string | null;
  publish_date: string | null;
  status: string | null;
  current_page: number | null;
  total_pages: number | null;
}

type ServerClient = Awaited<ReturnType<typeof createClient>>;

function ownedBooks(supabase: ServerClient, isLoggedIn: boolean, columns: string, countOnly = false) {
  let query = supabase
    .from('books')
    .select(columns, countOnly ? { count: 'exact', head: true } : undefined)
    .or('ownership_status.is.null,ownership_status.neq.방출')
    .or('format.is.null,format.neq.방출')
    .or('status.is.null,status.neq.방출');
  if (!isLoggedIn) query = query.not('is_adult', 'is', true);
  return query;
}

function toExhibitBook(row: ExhibitRow): ExhibitBook {
  return {
    id: row.id,
    title: toPlainText(row.title),
    author: formatAuthorName(toPlainText(row.author)),
    coverUrl: row.cover_image_url?.trim() || null,
    category: row.category,
    format: row.format,
    publishDate: row.publish_date,
    status: row.status,
    currentPage: row.current_page,
    totalPages: row.total_pages,
  };
}

function rowsOf(data: unknown): ExhibitRow[] {
  return (data ?? []) as ExhibitRow[];
}

type Selection =
  | { state: 'ok' | 'empty'; heading: ExhibitionHeading; books: ExhibitBook[] }
  | { state: 'error' };

async function selectExhibition(supabase: ServerClient, isLoggedIn: boolean): Promise<Selection> {
  const [readingCountRes, readingRes] = await Promise.all([
    ownedBooks(supabase, isLoggedIn, 'id', true).eq('status', '읽는 중'),
    ownedBooks(supabase, isLoggedIn, EXHIBIT_COLUMNS)
      .eq('status', '읽는 중')
      .order('purchase_date', { ascending: false, nullsFirst: false })
      .order('id', { ascending: false })
      .limit(EXHIBIT_SIZE),
  ]);
  if (readingCountRes.error || readingRes.error) return { state: 'error' };

  const readingCount = readingCountRes.count ?? 0;
  const reading = rowsOf(readingRes.data).map(toExhibitBook);

  if (readingCount >= EXHIBIT_SIZE) {
    return { state: 'ok', heading: readingHeading(readingCount), books: reading };
  }

  if (readingCount > 0) {
    const recentRes = await ownedBooks(supabase, isLoggedIn, EXHIBIT_COLUMNS)
      .order('purchase_date', { ascending: false, nullsFirst: false })
      .order('id', { ascending: false })
      .limit(EXHIBIT_SIZE * 2);
    if (recentRes.error) return { state: 'error' };
    const books = fillCollection(reading, rowsOf(recentRes.data).map(toExhibitBook));
    return {
      state: 'ok',
      heading: collectionHeading(readingCount, books.length - reading.length),
      books,
    };
  }

  const kstDate = toKstDate();
  const [ownedIdsRes, coveredIdsRes] = await Promise.all([
    ownedBooks(supabase, isLoggedIn, 'id'),
    ownedBooks(supabase, isLoggedIn, 'id').not('cover_image_url', 'is', null).neq('cover_image_url', ''),
  ]);
  if (ownedIdsRes.error || coveredIdsRes.error) return { state: 'error' };

  const ownedIds = rowsOf(ownedIdsRes.data).map((row) => row.id);
  if (ownedIds.length === 0) {
    return {
      state: 'empty',
      heading: { title: '오늘의 소장전', note: '등록된 도서가 없습니다.', moreHref: null },
      books: [],
    };
  }

  const ids = pickDailyIds(ownedIds, rowsOf(coveredIdsRes.data).map((row) => row.id), kstDate);
  const detailRes = await ownedBooks(supabase, isLoggedIn, EXHIBIT_COLUMNS).in('id', ids);
  if (detailRes.error) return { state: 'error' };
  const byId = new Map(rowsOf(detailRes.data).map((row) => [row.id, toExhibitBook(row)]));
  const books = ids.flatMap((id) => byId.get(id) ?? []);
  return { state: 'ok', heading: dailyHeading(kstDate), books };
}

export async function MobileExhibition() {
  const supabase = await createClient();
  const user = await getCurrentUser();
  const isLoggedIn = Boolean(user);

  const [selection, totalRes, releasedRes, completedRes] = await Promise.all([
    selectExhibition(supabase, isLoggedIn),
    supabase.from('books').select('*', { count: 'exact', head: true }),
    supabase
      .from('books')
      .select('*', { count: 'exact', head: true })
      .or('ownership_status.eq.방출,format.eq.방출,status.eq.방출'),
    supabase.from('books').select('*', { count: 'exact', head: true }).eq('status', '완독'),
  ]);

  const ownedCount =
    totalRes.error || releasedRes.error ? null : (totalRes.count ?? 0) - (releasedRes.count ?? 0);
  const completedCount = completedRes.error ? null : (completedRes.count ?? 0);

  const isError = selection.state === 'error';
  const heading: ExhibitionHeading = isError
    ? { title: '나의 서재', note: '전시를 불러오지 못했습니다.', moreHref: null }
    : selection.heading;

  return (
    <MovingLibrary
      heading={heading}
      books={toSlots(isError ? [] : selection.books)}
      isError={isError}
      canRegister={!isError && selection.state === 'empty' && isLoggedIn}
      ownedCount={ownedCount}
      completedCount={completedCount}
    />
  );
}

export function MobileExhibitionSkeleton() {
  return (
    <section className={styles.hero} aria-busy="true" aria-label="전시 로딩 중">
      <div
        className={`${styles.stage} ${styles.stageDesktop}`}
        style={{ ['--ratio' as string]: 1200 / LAYOUT_DESKTOP.h }}
      />
      <div
        className={`${styles.stage} ${styles.stageMobile}`}
        style={{ ['--ratio' as string]: 1200 / LAYOUT_MOBILE.h }}
      />
      <div className={styles.ledger} />
    </section>
  );
}
