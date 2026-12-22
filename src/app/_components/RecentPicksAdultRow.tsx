'use client';

import { toast } from 'sonner';
import { RackText } from './HomeRack';
import styles from './HomeSections.module.css';

export function RecentPicksAdultRow({ title, author }: { title: string; author: string }) {
  return (
    <button
      type="button"
      className={styles.item}
      onClick={() => toast.error('로그인 후 열람 가능한 도서입니다.')}
    >
      <span className={`${styles.cover} ${styles.coverAdult}`}>19</span>
      <RackText title={title} author={author} />
    </button>
  );
}
