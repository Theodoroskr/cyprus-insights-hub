export type SectionStory = { id: string; title: string; title_el?: string | null; title_en?: string; _lang?: "en" | "el"; vertical: string | null; published_at: string | null };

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

export type CompanyLink = { article_id: string; entity_id: string; entity_label: string | null };
export type CompanyStory = { company: string; companySlug: string | null; story: SectionStory };

/** One newest story per company, each story and each company used once, skipping stories already on the page. */
export function pickCompanyStories(links: CompanyLink[], stories: SectionStory[], slugs: Record<string, string>, exclude: Iterable<string> = [], n = 6): CompanyStory[] {
  const used = new Set<string>(exclude);
  const seenCo = new Set<string>();
  const out: CompanyStory[] = [];
  for (const s of stories) {
    if (out.length >= n) break;
    if (used.has(s.id)) continue;
    const link = links.find((l) => l.article_id === s.id && !seenCo.has(l.entity_id));
    if (!link) continue;
    used.add(s.id); seenCo.add(link.entity_id);
    out.push({ company: link.entity_label || "Company", companySlug: slugs[link.entity_id] ?? null, story: s });
  }
  return out;
}
