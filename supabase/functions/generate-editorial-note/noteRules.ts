/** Rules for the automated daily editorial note (pure, shared with tests). */
export type Edition = "cy" | "gr" | "intl";
export type NoteStory = { id: string; title: string | null; summary: string | null; title_el?: string | null; summary_el?: string | null; tags?: string[] | null; edition?: string[] | null; published_at: string };

const CYPRUS_RE = /\b(cyprus|cypriot|kypros|nicosia|lefkosia|limassol|lemesos|larnaca|larnaka|paphos|pafos|famagusta|ammochostos|kyrenia|troodos|ayia napa|protaras|cysec|cystat|cbc|cera|eac|cse)\b|(κύπρο|κυπρ|λευκωσ|λεμεσ|λάρνακ|πάφο)/i;
/** Same rule as src/lib/storyOrigin.ts isInternationalStory. */
export function isInternational(s: NoteStory): boolean {
  if ((s.tags ?? []).some((t) => t?.trim().toLowerCase() === "cyprus")) return false;
  const text = [s.title, s.summary].filter(Boolean).join(" ");
  return !!text.trim() && !CYPRUS_RE.test(text);
}

export const MIN_STORIES = 3;
export const MAX_STORIES = 10;

/** Stories the note may draw on: the edition's own, newest first, with readable text in its language. */
/** Hours of news a note looks back over; the smaller Greece edition gets a longer window. */
export const WINDOW_HOURS: Record<Edition, number> = { cy: 30, intl: 30, gr: 72 };

export function pickNoteStories(rows: NoteStory[], edition: Edition, now = new Date()): NoteStory[] {
  const since = now.getTime() - WINDOW_HOURS[edition] * 3600_000;
  const out = rows.filter((s) => {
    if (new Date(s.published_at).getTime() < since) return false;
    const ed = s.edition ?? ["cy"];
    if (edition === "gr") return ed.includes("gr") && !!(s.title_el || s.title);
    if (!ed.includes("cy") || !s.title || !s.summary) return false;
    return edition === "intl" ? isInternational(s) : !isInternational(s);
  });
  out.sort((a, b) => b.published_at.localeCompare(a.published_at));
  return out.length >= MIN_STORIES ? out.slice(0, MAX_STORIES) : [];
}

/** Cyprus calendar date (YYYY-MM-DD) for a moment. */
export function cyprusDate(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Nicosia" }).format(d);
}
