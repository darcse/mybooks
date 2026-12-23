'use client';
/* eslint-disable @next/next/no-img-element */

import { useCoverCandidates } from '@/hooks/useCoverCandidates';
import styles from './HomeSections.module.css';

export function RackCover({ url }: { url: string | null }) {
  const { src, imgRef, onLoad, onError } = useCoverCandidates(url);

  return (
    <span className={styles.cover}>
      {src ? (
        <img
          ref={imgRef}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={onLoad}
          onError={onError}
        />
      ) : null}
    </span>
  );
}
