import type { CSSProperties } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { buildSortedBookCategories } from './_utils';
import styles from './HomeSections.module.css';

const categoryHref = (cat: string) => `/books?category=${encodeURIComponent(cat)}&ownership=보유중`;

export function CollectionStatsSkeleton() {
  return (
    <section className={styles.category} aria-busy="true" aria-label="소장 도서 로딩 중">
      <div aria-hidden>
        <span className={`${styles.skeleton} block h-[30px] w-28`} />
        <span className={`${styles.skeleton} ${styles.skeletonLine} w-60 max-w-full`} />
      </div>
      <div aria-hidden>
        <span className={`${styles.skeleton} block h-10`} />
        <span className={`${styles.skeleton} ${styles.skeletonLine} w-2/3`} />
      </div>
    </section>
  );
}

export async function CollectionStats() {
  const supabase = await createClient();
  const [booksTotalRes, booksReleasedRes, booksReadingRes, categoryRes] = await Promise.all([
    supabase.from('books').select('*', { count: 'exact', head: true }),
    supabase
      .from('books')
      .select('*', { count: 'exact', head: true })
      .or('ownership_status.eq.방출,format.eq.방출,status.eq.방출'),
    supabase
      .from('books')
      .select('*', { count: 'exact', head: true })
      .eq('status', '읽는 중')
      .or('ownership_status.is.null,ownership_status.neq.방출')
      .or('format.is.null,format.neq.방출'),
    supabase.from('books').select('category, status, ownership_status, format'),
  ]);

  const hasError = Boolean(
    booksTotalRes.error || booksReleasedRes.error || booksReadingRes.error || categoryRes.error,
  );
  const totalBooksCount = booksTotalRes.count ?? 0;
  const ownedBooksCount = totalBooksCount - (booksReleasedRes.count ?? 0);
  const readingBooksCount = booksReadingRes.count ?? 0;
  const sortedCategories = buildSortedBookCategories(categoryRes.data ?? []);

  return (
    <section className={styles.category}>
      <div>
        <h2>
          <Link href="/books">소장 도서</Link>
        </h2>
        {hasError ? (
          <p className={`${styles.message} mt-2`}>소장 도서 통계를 불러오지 못했습니다.</p>
        ) : totalBooksCount === 0 ? (
          <p className={`${styles.message} mt-2`}>등록된 도서가 없습니다.</p>
        ) : (
          <p className={styles.counts}>
            <Link href="/books?ownership=전체">전체 {totalBooksCount}권</Link>
            <Link href="/books?ownership=보유중">보유 {ownedBooksCount}권</Link>
            <Link href="/books?status=읽는중">읽는 중 {readingBooksCount}권</Link>
          </p>
        )}
      </div>
      {hasError || totalBooksCount === 0 ? null : sortedCategories.length === 0 ? (
        <p className={styles.message}>보유 중인 도서가 없습니다.</p>
      ) : (
        <div>
          <div className={styles.distribution}>
            {sortedCategories.map(([cat, { owned }]) => (
              <Link
                key={cat}
                href={categoryHref(cat)}
                tabIndex={-1}
                aria-label={`${cat} ${owned}권`}
                title={`${cat} ${owned}권`}
                style={{ ['--n' as string]: owned } as CSSProperties}
              />
            ))}
          </div>
          <div className={styles.legend}>
            {sortedCategories.map(([cat, { completed, owned }]) => (
              <Link key={cat} href={categoryHref(cat)}>
                {cat}
                <b>
                  {completed}/{owned}
                </b>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
