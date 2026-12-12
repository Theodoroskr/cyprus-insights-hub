/** Show a story's Greek headline/summary when the reader chose Greek and one exists; otherwise English. */
export function localizeStory<T extends { title: string; summary?: string | null; title_el?: string | null; summary_el?: string | null }>(s: T, lang: string): T & { title_en: string; _lang: "en" | "el" } {
  if (lang === "el" && s.title_el) return { ...s, title_en: s.title, title: s.title_el, summary: s.summary_el || s.summary, _lang: "el" };
  return { ...s, title_en: s.title, _lang: "en" };
}
