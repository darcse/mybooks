import { useCallback, useEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react';
import { coverCandidates } from '@/lib/cover';

// url이 바뀌면 단계가 처음부터 시작되도록 호출하는 쪽에서 key={url}로 다시 마운트한다
export function useCoverCandidates(url: string | null | undefined) {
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

  const onLoad = useCallback(
    (event: SyntheticEvent<HTMLImageElement>) => check(event.currentTarget),
    [check],
  );

  return { src, imgRef, onLoad, onError: fail };
}
