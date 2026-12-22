const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function toKstDate(value: string | Date = new Date()): string {
  return new Date(new Date(value).getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

export function getKstYearMonth(value: string | Date = new Date()): { year: number; month: number } {
  const [year, month] = toKstDate(value).split('-').map(Number);
  return { year, month };
}

export function monthStartDate(year: number, month: number): string {
  return new Date(Date.UTC(year, month - 1, 1)).toISOString().slice(0, 10);
}

export function monthStartKstIso(year: number, month: number): string {
  return `${monthStartDate(year, month)}T00:00:00+09:00`;
}
