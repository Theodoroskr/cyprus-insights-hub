// Copy of src/lib/articleUrl.ts headlineSlug (edge functions can't import src/). Keep in step.
export function headlineSlug(title: string | null | undefined): string {
  return (title ?? "")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 80).replace(/-+[^-]*$/, (m) => (m.length > 1 && (title ?? "").length > 80 ? "" : m))
    .replace(/-+$/g, "");
}

