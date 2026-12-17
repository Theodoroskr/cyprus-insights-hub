// Copy of src/lib/articleUrl.ts headlineSlug (edge functions can't import src/). Keep in step.
const LABEL_PREFIX = /^\s*(?:press briefing transcript|press release|media release|media advisory|transcript|announcement)\s*[:\u2013\u2014-]\s+/i;

function slugify(text: string): string {
  return text
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 80).replace(/-+[^-]*$/, (m) => (m.length > 1 && text.length > 80 ? "" : m))
    .replace(/-+$/g, "");
}

export function headlineSlug(title: string | null | undefined): string {
  const t = title ?? "";
  return slugify(t.replace(LABEL_PREFIX, "")) || slugify(t);
}
