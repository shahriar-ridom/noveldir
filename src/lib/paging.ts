/** Parses a "page" route segment. Page 1 lives at the base URL, so "1" is not valid. */
export function parsePage(n: string | undefined): number | null {
  if (n === undefined) return 1;
  if (!/^\d{1,6}$/.test(n)) return null;
  const page = Number(n);
  return page >= 2 ? page : null;
}
