import { Suspense } from 'react';
import { CollectionStats, CollectionStatsSkeleton } from './_components/CollectionStats';
import { MobileExhibition, MobileExhibitionSkeleton } from './_components/MobileExhibition';
import { RecentPicks, RecentPicksSkeleton } from './_components/RecentPicks';
import { DashboardTimelessSection } from './_components/DashboardTimelessSection';
import home from './_components/HomeSections.module.css';

export const dynamic = 'force-dynamic';
export const preferredRegion = 'icn1';

export default function Page() {
  const year = new Date().getFullYear();
  return (
    <div className="mx-auto w-[min(91%,1360px)]">
      <Suspense fallback={<MobileExhibitionSkeleton />}>
        <MobileExhibition />
      </Suspense>

      <Suspense fallback={<CollectionStatsSkeleton />}>
        <CollectionStats />
      </Suspense>

      <Suspense fallback={<RecentPicksSkeleton />}>
        <RecentPicks />
      </Suspense>

      <DashboardTimelessSection />

      <footer className={home.footer}>
        <span>© {year} SSH Love. All rights reserved.</span>
        <span>Built with Claude, Cursor, and Stitch.</span>
      </footer>
    </div>
  );
}
