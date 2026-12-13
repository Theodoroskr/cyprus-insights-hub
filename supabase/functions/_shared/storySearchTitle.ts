/** Preserve facts and the original URL; strip only boilerplate prefixes. */
export function searchTitle(s: { title?: string | null; seo_title?: string | null }): string {
  const original = (s.title ?? "").trim();
  const fallback = original.replace(/^(?:Press Briefing Transcript|Transcript|Press Release)\s*:\s*/i, "").trim();
  const t = s.seo_title?.trim() || fallback || original;
  if (t.length <= 65) return t;
  const cut = t.slice(0, 65);
  const space = cut.lastIndexOf(" ");
  return cut.slice(0, space > 0 ? space : 65).replace(/[\s,;:–-]+$/, "");
}