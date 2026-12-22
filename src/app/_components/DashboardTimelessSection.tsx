'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthState } from '@/hooks/useAuthState';
import { formatAuthorName, toPlainText } from '@/lib/format';
import type { Photobook } from '@/app/photobook/types';
import { RACK_SIZE, RackGrid, RackLink, RackSection, RackSkeletonGrid } from './HomeRack';

type TimelessItem = Pick<Photobook, 'id' | 'title' | 'author' | 'cover_image_url'>;

export function DashboardTimelessSection() {
  const [loadingTimeless, setLoadingTimeless] = useState(true);
  const isAuthenticated = useAuthState();
  const [timelessPhotobooks, setTimelessPhotobooks] = useState<TimelessItem[]>([]);

  useEffect(() => {
    if (isAuthenticated === null) return;

    if (!isAuthenticated) {
      setTimelessPhotobooks([]);
      setLoadingTimeless(false);
      return;
    }

    let cancelled = false;
    (async () => {
      setLoadingTimeless(true);
      const supabase = createClient();
      const { data } = await supabase
        .from('photobook')
        .select('id,title,author,cover_image_url')
        .order('created_at', { ascending: false })
        .limit(30);
      if (cancelled) return;
      const timelessList = (data ?? []) as TimelessItem[];
      if (timelessList.length > 0) {
        const shuffled = [...timelessList].sort(() => Math.random() - 0.5);
        setTimelessPhotobooks(shuffled.slice(0, RACK_SIZE));
      } else {
        setTimelessPhotobooks([]);
      }
      setLoadingTimeless(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  if (isAuthenticated !== true || (!loadingTimeless && timelessPhotobooks.length === 0)) {
    return null;
  }

  return (
    <RackSection title="Timeless" moreHref="/photobook">
      {loadingTimeless ? (
        <RackSkeletonGrid />
      ) : (
        <RackGrid>
          {timelessPhotobooks.map((book) => (
            <RackLink
              key={book.id}
              href={`/photobook?view=${book.id}`}
              coverUrl={book.cover_image_url}
              title={toPlainText(book.title)}
              author={formatAuthorName(book.author)}
            />
          ))}
        </RackGrid>
      )}
    </RackSection>
  );
}
