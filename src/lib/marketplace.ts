// Marketplace rules shared by the page and tests. The database re-checks
// every limit (mp_submit_article, mp_hold_banner); these mirror them for the form.

export type Edition = "cy" | "gr" | "intl";
export const EDITIONS: { id: Edition; label: string; defaultLanguage: "en" | "el" }[] = [
  { id: "cy", label: "Cyprus", defaultLanguage: "en" },
  { id: "gr", label: "Greece", defaultLanguage: "el" },
  { id: "intl", label: "International", defaultLanguage: "en" },
];
export const editionLabel = (e: string) => EDITIONS.find((x) => x.id === e)?.label ?? e;
/** Languages an edition may be written in: Cyprus either, Greece Greek, International English. */
export const editionLanguages = (e: Edition): ("en" | "el")[] => (e === "cy" ? ["en", "el"] : e === "gr" ? ["el"] : ["en"]);

export const ARTICLE_LIMITS = { headline: 100, summaryWords: 50, bodyMin: 300, bodyMax: 900, extraImages: 2, links: 2 };

export function wordCount(t: string | null | undefined): number {
  const s = (t ?? "").trim();
  return s ? s.split(/\s+/).length : 0;
}

export interface ArticleDraft {
  headline: string; summary: string; body: string; category?: string | null; company_name?: string | null;
  cover_url?: string | null; cover_caption?: string | null; cover_credit?: string | null;
  extra_images?: unknown[]; links?: unknown[];
}

export function articleProblems(a: ArticleDraft): string[] {
  const p: string[] = [];
  const h = a.headline.trim();
  if (!h || a.headline.length > ARTICLE_LIMITS.headline) p.push("Headline must be 1–100 characters");
  const sw = wordCount(a.summary);
  if (sw === 0 || sw > ARTICLE_LIMITS.summaryWords) p.push("Summary must be 1–50 words");
  const bw = wordCount(a.body);
  if (bw < ARTICLE_LIMITS.bodyMin || bw > ARTICLE_LIMITS.bodyMax) p.push("Body must be 300–900 words");
  if (!a.category?.trim() || !a.company_name?.trim()) p.push("Category and company name are required");
  if (!a.cover_url || !a.cover_caption?.trim() || !a.cover_credit?.trim()) p.push("Cover image, caption and credit are required");
  if ((a.extra_images?.length ?? 0) > ARTICLE_LIMITS.extraImages) p.push("At most two additional images");
  if ((a.links?.length ?? 0) > ARTICLE_LIMITS.links) p.push("At most two external links");
  return p;
}

/** Calendar date (YYYY-MM-DD) in Europe/Nicosia for an instant. */
export function nicosiaDate(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Nicosia", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/** The instant that is 00:00 Europe/Nicosia on the given date (YYYY-MM-DD). */
export function nicosiaMidnight(date: string): Date {
  const guess = new Date(`${date}T00:00:00Z`);
  for (const offsetH of [2, 3]) {
    const t = new Date(guess.getTime() - offsetH * 3600_000);
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Nicosia", hour: "2-digit", hourCycle: "h23" }).format(t);
    if (nicosiaDate(t) === date && parts === "00") return t;
  }
  return guess;
}

export const addMonths = (month: string, n: number) => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 10);
};

/** A campaign runs 00:00 on the 1st of its month to 00:00 on the 1st of the next, Nicosia time. */
export function campaignWindow(month: string): { start: Date; end: Date } {
  return { start: nicosiaMidnight(month), end: nicosiaMidnight(addMonths(month, 1)) };
}

/** First month that can be booked: the current Nicosia month and earlier are closed. */
export function firstBookableMonth(now: Date): string {
  return addMonths(nicosiaDate(now).slice(0, 7) + "-01", 1);
}

/** Last day to book and get creative approved: N business days (Mon–Fri) before the 1st. */
export function creativeDeadline(month: string, businessDays: number): string {
  const d = new Date(`${month}T12:00:00Z`);
  let n = businessDays;
  while (n > 0) {
    d.setUTCDate(d.getUTCDate() - 1);
    const dow = d.getUTCDay();
    if (dow !== 0 && dow !== 6) n--;
  }
  return d.toISOString().slice(0, 10);
}

export function monthBookable(month: string, now: Date, businessDays: number): boolean {
  return month >= firstBookableMonth(now) && nicosiaDate(now) <= creativeDeadline(month, businessDays);
}

export interface Lot { id: string; credits: number; expires_at: string }
export interface ArticleRef { lot_id: string | null; status: string }

/** Available = unexpired unreserved credits; reserved = in review/approved/scheduled; used = published. */
export function creditSummary(lots: Lot[], articles: ArticleRef[], now: Date) {
  let available = 0, reserved = 0, used = 0;
  for (const l of lots) {
    const mine = articles.filter((a) => a.lot_id === l.id && a.status !== "rejected");
    const pub = mine.filter((a) => a.status === "published").length;
    const res = mine.length - pub;
    used += pub; reserved += res;
    if (new Date(l.expires_at) > now) available += Math.max(0, l.credits - mine.length);
  }
  return { available, reserved, used };
}

export const ARTICLE_STATUS_LABEL: Record<string, string> = {
  draft: "Draft", in_review: "In Review", changes_requested: "Changes Requested", approved: "Approved",
  scheduled: "Scheduled", published: "Published", rejected: "Rejected",
};

export const euro = (cents: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
