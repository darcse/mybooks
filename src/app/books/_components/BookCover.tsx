'use client';
/* eslint-disable @next/next/no-img-element */

import { useState, type CSSProperties } from 'react';
import { useCoverCandidates } from '@/hooks/useCoverCandidates';
import styles from './BookList.module.css';

interface BookCoverProps {
  url: string | null;
  title: string;
  author: string;
  locked: boolean;
  coverClassName?: string;
}

function withClass(base: string, extra?: string) {
  return extra ? `${base} ${extra}` : base;
}

export function BookCover({ url, title, author, locked, coverClassName }: BookCoverProps) {
  if (locked) {
    return (
      <span className={withClass(`${styles.cover} ${styles.coverFixed}`, coverClassName)} aria-hidden>
        <span className={styles.coverAdult}>19</span>
      </span>
    );
  }
  return (
    <BookCoverImage key={url ?? ''} url={url} title={title} author={author} coverClassName={coverClassName} />
  );
}

function BookCoverImage({ url, title, author, coverClassName }: Omit<BookCoverProps, 'locked'>) {
  const { src, imgRef, onLoad, onError } = useCoverCandidates(url);
  const [ratio, setRatio] = useState<number | null>(null);

  if (!src) {
    return (
      <span className={withClass(`${styles.cover} ${styles.coverFixed}`, coverClassName)} aria-hidden>
        <span className={styles.coverFallback}>
          <span className={styles.coverFallbackTitle}>{title}</span>
          {author ? <span className={styles.coverFallbackAuthor}>{author}</span> : null}
        </span>
      </span>
    );
  }
  return (
    <span className={styles.coverFrame}>
      <span
        className={withClass(ratio ? `${styles.cover} ${styles.coverSized}` : styles.cover, coverClassName)}
        style={ratio ? ({ '--ratio': ratio } as CSSProperties) : undefined}
      >
        <img
          ref={imgRef}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={(event) => {
            const img = event.currentTarget;
            if (img.naturalWidth > 0 && img.naturalHeight > 0) setRatio(img.naturalWidth / img.naturalHeight);
            onLoad(event);
          }}
          onError={onError}
        />
      </span>
    </span>
  );
}
