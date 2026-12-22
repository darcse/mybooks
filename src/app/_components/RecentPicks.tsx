import { createClient, getCurrentUser } from '@/lib/supabase/server';
import { formatAuthorName, formatComicAuthorName, toPlainText } from '@/lib/format';
import type { Book } from '@/app/books/types';
import type { Comic } from '@/app/comics/types';
import { RACK_SIZE, RackEmpty, RackGrid, RackLink, RackSection, RackSkeletonGrid } from './HomeRack';
import { RecentPicksAdultRow } from './RecentPicksAdultRow';

export function RecentPicksSkeleton() {
  return (
    <div aria-busy="true" aria-label="최근 구입 목록 로딩 중">
      <RackSection title="최근 구입 도서" moreHref="/books">
        <RackSkeletonGrid />
      </RackSection>
      <RackSection title="최근 구입 코믹스" moreHref="/comics">
        <RackSkeletonGrid />
      </RackSection>
    </div>
  );
}

export async function RecentPicks() {
  const supabase = await createClient();
  const user = await getCurrentUser();
  const isLoggedIn = Boolean(user);

  const [recentPurchaseRes, recentComicsRes] = await Promise.all([
    supabase
      .from('books')
      .select('id,title,author,cover_image_url,is_adult,purchase_date')
      .not('purchase_date', 'is', null)
      .order('purchase_date', { ascending: false })
      .limit(RACK_SIZE),
    supabase
      .from('comics')
      .select('id,title,author,cover_image_url,is_adult,created_at')
      .order('created_at', { ascending: false })
      .limit(RACK_SIZE),
  ]);

  const recentBooks = (recentPurchaseRes.data ?? []) as Book[];
  const recentComics = (recentComicsRes.data ?? []) as Comic[];

  return (
    <>
      <RackSection title="최근 구입 도서" moreHref="/books">
        {recentBooks.length === 0 ? (
          <RackEmpty>등록된 도서가 없습니다.</RackEmpty>
        ) : (
          <RackGrid>
            {recentBooks.map((book) => {
              const title = toPlainText(book.title);
              const author = formatAuthorName(book.author);
              if (book.is_adult && !isLoggedIn) {
                return <RecentPicksAdultRow key={book.id} title={title} author={author} />;
              }
              return (
                <RackLink
                  key={book.id}
                  href={`/books?view=${book.id}`}
                  coverUrl={book.cover_image_url}
                  title={title}
                  author={author}
                />
              );
            })}
          </RackGrid>
        )}
      </RackSection>

      <RackSection title="최근 구입 코믹스" moreHref="/comics">
        {recentComics.length === 0 ? (
          <RackEmpty>등록된 코믹스가 없습니다.</RackEmpty>
        ) : (
          <RackGrid>
            {recentComics.map((comic) => {
              const title = toPlainText(comic.title);
              const author = formatComicAuthorName(comic.author);
              if (comic.is_adult && !isLoggedIn) {
                return <RecentPicksAdultRow key={comic.id} title={title} author={author} />;
              }
              return (
                <RackLink
                  key={comic.id}
                  href={`/comics?view=${comic.id}`}
                  coverUrl={comic.cover_image_url}
                  title={title}
                  author={author}
                />
              );
            })}
          </RackGrid>
        )}
      </RackSection>
    </>
  );
}
