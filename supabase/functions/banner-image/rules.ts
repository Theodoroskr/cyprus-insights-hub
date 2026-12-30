/** Storage path in a banner-image address, or null when it is not a plain file path. */
export function bannerPathOf(pathname: string): string | null {
  const path = pathname.split("/banner-image/")[1] ?? "";
  return /^[A-Za-z0-9_-]+(?:[./][A-Za-z0-9_-]+)*$/.test(path) ? path : null;
}

export function isLive(b: { is_active: boolean; starts_at: string | null; ends_at: string | null }, now: Date): boolean {
  return b.is_active && (!b.starts_at || new Date(b.starts_at) <= now) && (!b.ends_at || new Date(b.ends_at) >= now);
}
