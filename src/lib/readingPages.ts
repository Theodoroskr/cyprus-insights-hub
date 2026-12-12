/** Pages where people read or study: no scrolling headline strip there (front pages have their own markets line). */
const READING = [/^\/article\//, /^\/news\/[^/]+/, /^\/financial-literacy\/academy(\/|$)/, /^\/financial-literacy\/calculators/, /^\/sme\/tools/, /^\/explore\/news\/[^/]+/];

export function showNewsTicker(pathname: string): boolean {
  if (pathname === "/") return false;
  return !READING.some((r) => r.test(pathname));
}
