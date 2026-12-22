import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RackCover } from './RackCover';
import styles from './HomeSections.module.css';

export const RACK_SIZE = 4;

interface RackSectionProps {
  title: string;
  moreHref: string;
  children: ReactNode;
}

export function RackSection({ title, moreHref, children }: RackSectionProps) {
  return (
    <section className={styles.block}>
      <div className={styles.blockHead}>
        <h2>{title}</h2>
        <Link href={moreHref} className={styles.more}>
          더보기 <ArrowRight size={18} strokeWidth={1.8} aria-hidden />
        </Link>
      </div>
      {children}
    </section>
  );
}

export function RackGrid({ children }: { children: ReactNode }) {
  return <div className={styles.rack}>{children}</div>;
}

export function RackText({ title, author }: { title: string; author: string }) {
  return (
    <span className={styles.itemText}>
      <span className={styles.itemTitle}>{title}</span>
      <small className={styles.itemAuthor}>{author}</small>
    </span>
  );
}

interface RackLinkProps {
  href: string;
  coverUrl: string | null;
  title: string;
  author: string;
}

export function RackLink({ href, coverUrl, title, author }: RackLinkProps) {
  return (
    <Link href={href} className={styles.item}>
      <RackCover key={coverUrl ?? ''} url={coverUrl} />
      <RackText title={title} author={author} />
    </Link>
  );
}

export function RackEmpty({ children }: { children: ReactNode }) {
  return <p className={`${styles.message} mt-[22px]`}>{children}</p>;
}

export function RackSkeletonGrid() {
  return (
    <div className={styles.rack} aria-hidden>
      {Array.from({ length: RACK_SIZE }).map((_, i) => (
        <span key={i} className={styles.item}>
          <span className={`${styles.cover} ${styles.skeleton}`} />
          <span className={styles.itemText}>
            <span className={`${styles.skeleton} ${styles.skeletonLine} w-4/5`} />
            <span className={`${styles.skeleton} ${styles.skeletonLine} w-1/2`} />
          </span>
        </span>
      ))}
    </div>
  );
}
