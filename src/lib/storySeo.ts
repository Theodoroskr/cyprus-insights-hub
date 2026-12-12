/** Search headline: the editor/AI `seo_title` when set, else the page headline, kept to 65 characters on a word break. */
export function searchTitle(s: { title?: string | null; seo_title?: string | null }): string {
  const t = (s.seo_title || s.title || "").trim();
  if (t.length <= 65) return t;
  const cut = t.slice(0, 65);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 40)).replace(/[\s,;:–-]+$/, "") ;
}

const HIDDEN_TAGS = new Set(["global", "local", "international"]);
/** Public tags: duplicates that differ only by capitals are merged (first spelling kept) and edition words are dropped. */
export function publicTags(tags?: string[] | null): string[] {
  const seen = new Set<string>(); const out: string[] = [];
  for (const raw of tags ?? []) {
    const t = raw?.trim(); if (!t) continue;
    const k = t.toLowerCase();
    if (HIDDEN_TAGS.has(k) || seen.has(k)) continue;
    seen.add(k); out.push(t);
  }
  return out;
}
