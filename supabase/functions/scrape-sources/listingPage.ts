// Helpers for a source's news listing page (pure, no Deno APIs — unit tested).

const ERROR_PAGE = new RegExp(
  [
    "^\\s*#*\\s*404\\b",
    "page not found",
    "page (?:you (?:are|were) looking for )?(?:could not be found|is no longer here|does not exist)",
    "the requested url .* was not found",
    "404 - file or directory not found",
    "^\\s*#*\\s*server error",
    "^\\s*#*\\s*not found\\s*$",
    "access denied",
    "error 404",
  ].join("|"),
  "im",
);

/** Why the listing page is unusable, or null when it looks like a real page. */
export function listingPageProblem(markdown: string, statusCode?: number | null): string | null {
  if (statusCode && statusCode >= 400) {
    return statusCode === 404 || statusCode === 410
      ? `News page not found (HTTP ${statusCode}) — the site has moved it`
      : `News page returned HTTP ${statusCode}`;
  }
  const text = (markdown || "").trim();
  if (text.length < 100) return "No meaningful content scraped";
  // Look at the top of the page (and the page title) only — articles may mention "404" later.
  const head = text.slice(0, 600);
  if (text.length < 3000 && ERROR_PAGE.test(head)) return "News page not found — the site has moved it";
  if (/^[^\n]*(?:page not found|error 404|404 not found)/i.test(head)) return "News page not found — the site has moved it";
  return null;
}

/**
 * Duplicate-check key within one source. Keep Greek letters: stripping them leaves
 * unrelated Greek headlines with the same digits (often just the year).
 * Very short keys use the story address, which distinguishes short headlines too.
 */
export function storySourceKey(title: string, url?: string | null): string {
  const key = (title || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\p{Script=Greek}]/gu, "")
    .slice(0, 60);
  if (key.length >= 15 || !url) return key;
  return url.toLowerCase().replace(/[^a-z0-9\p{Script=Greek}]/gu, "").slice(-60) || key;
}

/**
 * Duplicate-check key for an article URL. Keeps meaningful query strings
 * (e.g. GetFile.aspx?guid=…, PressRelease?id=…) and drops only tracking parameters.
 */
export function canonicalArticleUrl(url: string | null | undefined): string | null {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  try {
    const u = new URL(url.trim());
    u.hash = "";
    for (const key of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$|ref$|lang$)/i.test(key)) u.searchParams.delete(key);
    }
    u.searchParams.sort();
    const path = u.pathname.replace(/\/+$/, "");
    const qs = u.searchParams.toString();
    return `${u.protocol}//${u.host}${path}${qs ? `?${qs}` : ""}`.toLowerCase();
  } catch {
    return null;
  }
}

const LANGUAGE_LINK = /^\s*[-*]?\s*\[(?:[a-z]{2})?(?:български|español|čeština|dansk|deutsch|eesti|ελληνικά|english|français|gaeilge|hrvatski|italiano|latviešu|lietuvių|magyar|malti|nederlands|polski|português|română|slovenčina|slovenščina|suomi|svenska|русский|українська|türkçe)\]\([^)]*\)\s*$/i;

/**
 * Trim site chrome from a listing page so the article list fits the extraction budget.
 * Keeps links and images (needed for article URLs and photos).
 */
export function prepareListingMarkdown(markdown: string, maxChars = 20000): string {
  const lines = (markdown || "").split("\n");
  const kept: string[] = [];
  for (const line of lines) {
    const l = line.trim();
    if (LANGUAGE_LINK.test(l)) continue;
    if (/^\[skip to (?:main )?content\]/i.test(l)) continue;
    if (/cookie|accept all|accept only essential|privacy settings/i.test(l) && l.length < 300) continue;
    if (/^(?:select your language|close|✕|×)$/i.test(l)) continue;
    if (/official (?:website of the european union|eu website)|how do you know\?|addresses are in the \*\*europa\.eu\*\*/i.test(l)) continue;
    // Empty table scaffolding ("|  |  |", "| --- |").
    if (/^\s*\|[\s|:-]*\|?\s*$/.test(line)) continue;
    kept.push(line);
  }
  let text = dropMenus(kept).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  // Still too long: the page's main title usually marks where the real list starts.
  if (text.length > maxChars) {
    const h1 = text.search(/^# \S/m);
    if (h1 > 0 && text.length - h1 >= 1500) text = text.slice(h1);
  }
  return text.slice(0, maxChars);
}

// A bullet or table cell holding only a short link ("Starting a Company").
const MENU_LINK = /^\s*(?:[-*+]|\|(?:\s*\|)*)?\s*\[([^\]]{1,40})\]\([^)]*\)\s*\|?\s*$/;

function isMenuLine(line: string): boolean {
  const m = line.match(MENU_LINK);
  return !!m && m[1].trim().split(/\s+/).length <= 5;
}

/** Remove runs of 3+ short-link lines (site menus); a lone short headline is kept. */
function dropMenus(lines: string[]): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    if (!isMenuLine(lines[i])) { out.push(lines[i]); i++; continue; }
    let j = i;
    const run: string[] = [];
    while (j < lines.length && (isMenuLine(lines[j]) || lines[j].trim() === "")) { run.push(lines[j]); j++; }
    if (run.filter(isMenuLine).length < 3) out.push(...run);
    i = j;
  }
  return out;
}

/** Links that lead to a section, topic, gallery, live-stream or image instead of a single story. */
const NOT_STORY_URL = [
  /\/topics?\//i,
  /\/esmas-activities\//i,
  /\/index\.[a-z]{2}\.html$/i,
  /\/live-streaming\/?$/i,
  /\.(jpe?g|png|gif|webp|svg)(\?.*)?$/i,
  /\/(home|homepage)\/?$/i,
  /#!?\/?$/,
];
/** A bare news/press listing address; with a query string (?id=, ?announcement=) it points at one item. */
const LISTING_URL = /\/(news|press|announcements)\/?$/i;
/** Photo galleries count as stories only when they come with a written report. */
const GALLERY_URL = /\/photo-galler(y|ies)\//i;
/** Headlines that name a website section or holding page rather than a story. */
const NOT_STORY_TITLE =
  /^(featured story|maintenance in progress|scheduled portal maintenance|photo gallery|\d{1,2} \w+ \d{4} photo gallery|daily news|archive( \(.*\))?|news( \(.*\))?|live streaming\b.*|plenary agenda|weekly schedule of parliamentary committees|parliamentary committee reports|parliamentary diplomacy|latest monetary policy press conference|statement by the)$/i;

function wordCount(text: string | null | undefined): number {
  return (text || "").replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
}

/** Why a collected link is not a single story (section/topic page, gallery, image), or null. */
export function notAStoryPage(url: string | null | undefined, title: string | null | undefined, storyText?: string | null): string | null {
  const u = (url || "").trim();
  if (u) {
    let path = u;
    let query = "";
    try { const parsed = new URL(u); path = parsed.pathname + (parsed.hash || ""); query = parsed.search; } catch { /* keep raw */ }
    // A query string (?id=, ?announcement=) points at one item, even on a /news path
    if (NOT_STORY_URL.some((re) => re.test(path)) || (!query && LISTING_URL.test(path))) return "Link is a section page or file, not a story";
    if (GALLERY_URL.test(path) && wordCount(storyText) < 60) return "Photo gallery without a written report";
  }
  if (NOT_STORY_TITLE.test((title || "").trim())) return "Headline names a website section, not a story";
  return null;
}

const ARTICLE_ERROR_LINE = /^\s*#+\s*(?:404|410|not found|page not found|server error)\b|sorry,? (?:this|the) page (?:does not exist|could not be found|is not available)|the page you (?:are|were) looking for (?:could not be found|does not exist|is no longer)|404 - file or directory not found|error 404|404 not found/im;

/**
 * Why a single article page is unusable (an error/"page not found" screen), or null.
 * Error pages often have kilobytes of site navigation before the "404" heading,
 * so short pages are searched in full.
 */
export function articlePageProblem(markdown: string, statusCode?: number | null): string | null {
  if (statusCode && statusCode >= 400) return `Article page returned HTTP ${statusCode}`;
  const text = (markdown || "").trim();
  if (text.length < 150) return "No meaningful article text";
  const window = text.length < 8000 ? text : text.slice(0, 1500);
  if (ARTICLE_ERROR_LINE.test(window)) return "Article page is a 'page not found' screen";
  return null;
}

export { describesMissingPage } from "../_shared/missingPage.ts";
