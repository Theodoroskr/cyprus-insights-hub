export type SectionStory = { id: string; title: string; vertical: string | null; published_at: string | null };

/** Newest `n` stories per section key, each story used once across all sections (in key order). */
export function pickPerSection(rows: SectionStory[], keys: { id: string; vertical: string }[], n = 2, exclude: Iterable<string> = []) {
  const used = new Set<string>(exclude);
  const out: Record<string, SectionStory[]> = {};
  for (const k of keys) {
    out[k.id] = rows.filter((r) => r.vertical === k.vertical && !used.has(r.id)).slice(0, n);
    out[k.id].forEach((r) => used.add(r.id));
  }
  return out;
}
