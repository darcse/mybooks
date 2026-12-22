'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { coverCandidates } from '@/lib/cover';
import styles from './HomeSections.module.css';

export function RackCover({ url }: { url: string | null }) {
  const candidates = useMemo(() => coverCandidates(url), [url]);
  const [stage, setStage] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const src = candidates[stage] ?? null;

  // 같은 실패가 effect와 이벤트에서 두 번 들어와도 한 단계만 넘어간다
  const fail = useCallback(
    () => setStage((current) => (current === stage ? stage + 1 : current)),
    [stage],
  );
  const check = useCallback(
    (img: HTMLImageElement) => {
      if (img.naturalWidth === 0) fail();
    },
    [fail],
  );

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) check(img);
  }, [src, check]);

  return (
    <span className={styles.cover}>
      {src ? (
        <img
          ref={imgRef}
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={(event) => check(event.currentTarget)}
          onError={fail}
        />
      ) : null}
    </span>
  );
}
