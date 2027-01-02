// Official news lists read by rule instead of AI: only dated, real stories from the source's own
// news section are collected, so section pages, menus and routine notices never become articles.

export interface ListedStory { title: string; url: string; date: string; }
interface ListingRule {
  /** Addresses that are single stories on this site. */
  story: RegExp;
  /** The list prints the date after the headline instead of before it. */
  dateAfter?: boolean;
  /** Extra check: false for items that are not news for our readers. */
  keep?: (title: string, url: string) => boolean;
}

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Routine supply interruptions are service notices, not business news. */
const OUTAGE = /\b(?:interruptions?|outages?|power cuts?|disruptions?)\b|supply will be interrupted|διακοπ/i;
/** Training invitations; same rule as ComplianceHub. */
const TRAINING = /seminar|webinar|forum|programme for|conference|training|σεμιναρ|συνεδρι/i;
/** The Fund's own hiring and tender paperwork. */
const TENDER = /διαγωνισμ|καταταξ|αγορα υπηρεσιων|υποψηφιων/i;

/** The Ministry also covers trade and industry. Its own name contains "energy", so it is removed first. */
export function isMinistryEnergyRelease(url: string): boolean {
  const slug = (url.split("/energeia-eborio-viomichania/")[1] || "").toLowerCase()
    .replace(/ypourg(?:os|ou|o|eio|eiou)-energeias(?:-e(?:m)?boriou)?(?:-kai-viomichanias)?/g, "");
  return /energei|ilektri|fotovolt|fysik(?:o|ou)-aeri|(?:^|-)aoz(?:-|\/|$)|geotris|geotryp|koitasm|ydrogonanthrak|kafsim|exoikonom|ananeosim|apothikefs|diasyndes/.test(slug);
}

const RULES: Record<string, ListingRule> = {
  "bank-of-cyprus-press": { story: /^https:\/\/www\.bankofcyprus\.com\/en-gb\/group\/news-archive\/[^/?#]+\/?$/i, dateAfter: true },
  "mokas": { story: /^https:\/\/www\.law\.gov\.cy\/law\/mokas\/mokas\.nsf\/all\/[0-9a-f]{32}\?opendocument$/i, keep: (t) => !TRAINING.test(plain(t)) },
  "resec-fund": { story: /^https:\/\/resecfund\.org\.cy\/el\/node\/\d+$/i, keep: (t) => !TENDER.test(plain(t)) },
  "energy-gov-cy": { story: /^https:\/\/www\.gov\.cy\/energeia-eborio-viomichania\/[^/?#]+\/?$/i, keep: (_t, u) => isMinistryEnergyRelease(u) },
  "eac": { story: /^https:\/\/www\.eac\.com\.cy\/en\/[^/?#]+\/$/i, keep: (t) => !OUTAGE.test(plain(t)) },
  "alphabank-cy": { story: /^https:\/\/www\.alphabank\.com\.cy\/en\/the-bank\/press-office\/[^/?#]+$/i },
};

const MONTHS: [RegExp, number][] = [
  [/^(?:jan|ιαν)/, 1], [/^(?:feb|φεβ)/, 2], [/^(?:mar|μαρ)/, 3], [/^(?:apr|απρ)/, 4], [/^(?:may|μαι)/, 5], [/^(?:jun|ιουν)/, 6],
  [/^(?:jul|ιουλ)/, 7], [/^(?:aug|αυγ)/, 8], [/^(?:sep|σεπ)/, 9], [/^(?:oct|οκτ)/, 10], [/^(?:nov|νοε)/, 11], [/^(?:dec|δεκ)/, 12],
];

function datesIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/(?<![\d/.])(\d{1,2})(?:[/.](\d{1,2})[/.]|\s+(\p{L}{3,})\s+)(20\d{2})(?!\d)/gu)) {
    const month = m[2] ? Number(m[2]) : MONTHS.find(([re]) => re.test(plain(m[3]).toLowerCase()))?.[1];
    const day = Number(m[1]);
    if (!month || month > 12 || day < 1 || day > 31) continue;
    out.push(`${m[4]}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  }
  return out;
}

/** How far back a first collection reaches; older releases are archive material. */
export const LISTING_DAYS = 120;

/**
 * Stories on an official dated list, newest rules applied, or null when the source has no rule.
 * `listed` counts every dated story seen, so "nothing new" is not mistaken for a broken page.
 */
export function datedListing(slug: string, markdown: string, now = new Date()): { listed: number; stories: ListedStory[] } | null {
  const rule = RULES[slug];
  if (!rule) return null;
  const links = [...(markdown || "").matchAll(/\]\((https?:\/\/[^)\s]+)[^)]*\)/g)]
    .map((m) => ({ url: m[1], start: m.index!, end: m.index! + m[0].length }))
    .filter((l) => rule.story.test(l.url));
  const today = now.toISOString().slice(0, 10);
  const oldest = new Date(now.getTime() - LISTING_DAYS * 86400_000).toISOString().slice(0, 10);
  const found = new Map<string, ListedStory>();

  links.forEach((link, i) => {
    const key = link.url.toLowerCase().replace(/\/$/, "");
    if (found.has(key)) return;
    const block = markdown.slice(i ? links[i - 1].end : 0, link.start);
    // The headline is the last written line of the link text.
    const lastLine = block.split("\n").map((l) => l.replace(/\\$/, "").trim()).filter(Boolean).pop() || "";
    if (/!\[[^\]]*$|!\[[^\]]*\]\([^)]*\)$/.test(lastLine)) return; // the story's picture link; its headline follows
    const title = lastLine.slice(lastLine.lastIndexOf("[") + 1).replace(/^View about /i, "").replace(/\\([|[\]*_])/g, "$1").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
    if (title.length < 10) return;
    const around = rule.dateAfter
      ? markdown.slice(link.end, links.slice(i + 1).find((n) => n.url !== link.url)?.start ?? link.end + 600)
      : block.slice(0, block.lastIndexOf(lastLine) + lastLine.lastIndexOf("[") + 1);
    const dates = datesIn(around);
    const date = rule.dateAfter ? dates[0] : dates[dates.length - 1];
    if (!date || date > today) return;
    found.set(key, { title, url: link.url, date });
  });

  const all = [...found.values()];
  return {
    listed: all.length,
    stories: all.filter((s) => s.date >= oldest && (rule.keep?.(s.title, s.url) ?? true)),
  };
}

/** List pages shorten long headlines ("…τ..."); the story page has the full one. */
export function fullHeadline(listed: string, page: string): string {
  if (!/(?:\.\.\.|…)$/.test(listed)) return listed;
  const heading = page.match(/^#\s+(.{10,})$/m)?.[1].trim();
  const stem = listed.replace(/(?:\.\.\.|…)$/, "").trim();
  return heading?.startsWith(stem) ? heading : listed;
}

/** A release collected late keeps its own date, so old news never appears (or is shared) as today's. */
export function releaseTime(date: string, now = new Date()): string {
  const noon = new Date(`${date}T09:00:00Z`);
  return now.getTime() - noon.getTime() < 36 * 3600_000 ? now.toISOString() : noon.toISOString();
}
