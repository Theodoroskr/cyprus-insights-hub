/** Reader-facing status rules for funding calls and tenders (Greece funding tabs, Cross-Border block, call pages). */
export type Lang = "en" | "el";
export const CLOSING_SOON_DAYS = 14;
export type DeadlineStatus = "upcoming" | "open" | "closing_soon" | "ongoing" | "closed";

const day = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));

/** Whole days from today to the deadline (0 = closes today); null when no deadline. */
export function daysLeft(deadline: string | null | undefined, today: string): number | null {
  if (!deadline) return null;
  return Math.round((day(deadline) - day(today)) / 86_400_000);
}

export function deadlineStatus(c: { opening_date?: string | null; deadline_date?: string | null }, today: string): DeadlineStatus {
  const left = daysLeft(c.deadline_date, today);
  if (left != null && left < 0) return "closed";
  if (c.opening_date && c.opening_date > today) return "upcoming";
  if (left == null) return "ongoing";
  return left <= CLOSING_SOON_DAYS ? "closing_soon" : "open";
}

export const STATUS_LABEL: Record<DeadlineStatus, Record<Lang, string>> = {
  upcoming: { en: "Opening soon", el: "Ανοίγει σύντομα" },
  open: { en: "Open", el: "Ανοιχτή" },
  closing_soon: { en: "Closing soon", el: "Λήγει σύντομα" },
  ongoing: { en: "Open, no fixed deadline", el: "Ανοιχτή χωρίς προθεσμία" },
  closed: { en: "Closed", el: "Έκλεισε" },
};

export function statusLine(c: { opening_date?: string | null; deadline_date?: string | null }, today: string, lang: Lang): string {
  const s = deadlineStatus(c, today); const left = daysLeft(c.deadline_date, today);
  const base = STATUS_LABEL[s][lang];
  if ((s === "open" || s === "closing_soon") && left != null)
    return `${base} · ${left === 0 ? (lang === "el" ? "λήγει σήμερα" : "closes today") : lang === "el" ? `${left} ημέρες ακόμη` : `${left} day${left === 1 ? "" : "s"} left`}`;
  return base;
}

/** Greece funding page tabs, kept in the address (?tab=) so a link opens the same view. */
export type GrFundingTab = "open" | "closing" | "news";
export function grFundingTab(p: URLSearchParams): GrFundingTab {
  const t = p.get("tab");
  return t === "closing" || t === "news" ? t : "open";
}

export const CHANGE_LABEL: Record<string, Record<Lang, string>> = {
  deadline_extension: { en: "Deadline extended", el: "Παράταση προθεσμίας" },
  deadline_change: { en: "Deadline changed", el: "Αλλαγή προθεσμίας" },
  budget_change: { en: "Budget changed", el: "Αλλαγή προϋπολογισμού" },
};
export const changeLabel = (kind: string, lang: Lang) => CHANGE_LABEL[kind]?.[lang] ?? kind;
