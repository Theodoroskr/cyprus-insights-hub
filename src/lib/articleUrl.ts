// Story web addresses carry the headline after the id: /article/<id>/<headline-slug>.
// The id alone still opens the story (and is then rewritten to the full address).

// Labels that say what kind of document a story is, not what it is about.
const LABEL_PREFIX = /^\s*(?:press briefing transcript|press release|media release|media advisory|transcript|announcement)\s*[:\u2013\u2014-]\s+/i;

function slugify(text: string): string {
  return text
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 80).replace(/-+[^-]*$/, (m) => (m.length > 1 && text.length > 80 ? "" : m))
    .replace(/-+$/g, "");
}

/** Address words as written before label prefixes were dropped; those links still open. */
export function legacyHeadlineSlug(title: string | null | undefined): string {
  return slugify(title ?? "");
}

export function headlineSlug(title: string | null | undefined): string {
  const t = title ?? "";
  return slugify(t.replace(LABEL_PREFIX, "")) || slugify(t);
}

export function articlePath(id: string, title?: string | null): string {
  const slug = headlineSlug(title);
  return slug ? `/article/${id}/${slug}` : `/article/${id}`;
}

/** Sponsored pages: /sponsored/<id>/<headline-slug>; the id alone still opens the page. */
export function sponsoredPath(id: string, title?: string | null): string {
  const slug = slugify(title ?? "");
  return slug ? `/sponsored/${id}/${slug}` : `/sponsored/${id}`;
}
