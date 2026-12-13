// Shared with ingestion so saved titles and browser/publish-time fallbacks agree.
export { searchTitle } from "../../supabase/functions/_shared/storySearchTitle";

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
