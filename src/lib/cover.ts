const ALADIN_HOST = 'image.aladin.co.kr';
const ALADIN_SIZE_SEGMENT = /\/(coversum|cover200|cover)\//;

export function toLargeCoverUrl(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  if (parsed.hostname !== ALADIN_HOST) return url;
  parsed.pathname = parsed.pathname.replace(ALADIN_SIZE_SEGMENT, '/cover500/');
  return parsed.toString();
}

export function coverCandidates(url: string | null | undefined): string[] {
  const original = url?.trim();
  if (!original) return [];
  const large = toLargeCoverUrl(original);
  return large === original ? [original] : [large, original];
}
