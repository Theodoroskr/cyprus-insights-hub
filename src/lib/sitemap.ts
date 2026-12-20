// Pure helpers used by scripts/generate-sitemap.ts to build the sitemap files
// served from the site's own domain.

import { DIRECTORY_SECTORS, sectorPath } from "./directorySectors";
import { EXECUTIVE_ROLES, executivePath } from "./executive";
import { SITE_HOST } from "./edition";

export const SITE_URL = SITE_HOST;

/** Max URLs per child sitemap (the protocol allows 50,000). */
export const COMPANIES_PER_SITEMAP = 20000;

export interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const DISTRICTS = ["nicosia", "limassol", "larnaca", "paphos", "famagusta"];

export const STATIC_ENTRIES: SitemapEntry[] = [
  { path: "/executive", changefreq: "daily", priority: "0.8" },
  ...EXECUTIVE_ROLES.map(r => ({ path: executivePath(r.slug), changefreq: "daily" as const, priority: "0.7" })),
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/directory", changefreq: "daily", priority: "0.9" },
  ...DIRECTORY_SECTORS.map((s) => ({ path: sectorPath(s), changefreq: "weekly" as const, priority: "0.7" })),
  { path: "/directory/cysec-licensed-firms", changefreq: "weekly", priority: "0.8" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" },
  { path: "/news", changefreq: "daily", priority: "0.8" },
  { path: "/fintech", changefreq: "weekly", priority: "0.8" },
  { path: "/compliance", changefreq: "daily", priority: "0.8" },
  { path: "/energy", changefreq: "daily", priority: "0.8" },
  { path: "/energy/news", changefreq: "daily", priority: "0.7" },
  { path: "/explore", changefreq: "weekly", priority: "0.7" },
  { path: "/explore/nicosia-countryside", changefreq: "weekly", priority: "0.7" },
  { path: "/explore/conference-venues", changefreq: "weekly", priority: "0.6" },
  { path: "/explore/news", changefreq: "daily", priority: "0.7" },
  { path: "/compliance/regulatory-updates", changefreq: "daily", priority: "0.7" },
  { path: "/compliance/sanctions", changefreq: "daily", priority: "0.7" },
  { path: "/compliance/country-risk", changefreq: "weekly", priority: "0.7" },
  { path: "/compliance/deadlines", changefreq: "daily", priority: "0.7" },
  { path: "/compliance/guidance", changefreq: "monthly", priority: "0.5" },
  { path: "/regtech", changefreq: "weekly", priority: "0.8" },
  { path: "/sme", changefreq: "weekly", priority: "0.8" },
  { path: "/sme/tools", changefreq: "monthly", priority: "0.7" },
  { path: "/interviews", changefreq: "weekly", priority: "0.7" },
  { path: "/trade", changefreq: "weekly", priority: "0.7" },
  { path: "/real-estate", changefreq: "monthly", priority: "0.7" },
  ...["cyprus", "greece", "global"].map((m) => ({ path: `/research/corruption-perceptions/${m}`, changefreq: "weekly" as const, priority: "0.6" })),
  { path: "/tourism", changefreq: "monthly", priority: "0.7" },
  { path: "/intl", changefreq: "daily", priority: "0.8" },
  { path: "/intl/markets", changefreq: "daily", priority: "0.7" },
  { path: "/intl/companies", changefreq: "daily", priority: "0.7" },
  { path: "/intl/fintech", changefreq: "daily", priority: "0.7" },
  { path: "/intl/compliance", changefreq: "daily", priority: "0.7" },
  { path: "/intl/funding", changefreq: "daily", priority: "0.7" },
  { path: "/intl/data", changefreq: "weekly", priority: "0.7" },
  { path: "/economy", changefreq: "weekly", priority: "0.7" },
  { path: "/rankings", changefreq: "daily", priority: "0.7" },
  { path: "/funding", changefreq: "daily", priority: "0.8" },
  { path: "/company-announcements", changefreq: "daily", priority: "0.7" },
  { path: "/financial-literacy", changefreq: "weekly", priority: "0.6" },
  { path: "/financial-literacy/academy", changefreq: "weekly", priority: "0.6" },
  { path: "/financial-literacy/observatory", changefreq: "weekly", priority: "0.5" },
  { path: "/financial-literacy/household", changefreq: "weekly", priority: "0.5" },
  { path: "/financial-literacy/cost-of-living", changefreq: "weekly", priority: "0.5" },
  { path: "/financial-literacy/credit", changefreq: "weekly", priority: "0.5" },
  { path: "/financial-literacy/calculators", changefreq: "weekly", priority: "0.5" },
  { path: "/financial-literacy/research", changefreq: "weekly", priority: "0.5" },
  { path: "/financial-literacy/campaigns", changefreq: "weekly", priority: "0.5" },
  { path: "/financial-literacy/methodology", changefreq: "weekly", priority: "0.5" },
  { path: "/intelligence/mastercard", changefreq: "monthly", priority: "0.6" },
  { path: "/intelligence/mastercard/spendingpulse", changefreq: "monthly", priority: "0.5" },
  { path: "/open-data", changefreq: "monthly", priority: "0.5" },
  ...DISTRICTS.map((d) => ({ path: `/real-estate/${d}`, changefreq: "monthly" as const, priority: "0.6" })),
  ...DISTRICTS.map((d) => ({ path: `/directory/city/${d}`, changefreq: "weekly" as const, priority: "0.7" })),
  { path: "/resources", changefreq: "weekly", priority: "0.6" },
  { path: "/privacy", changefreq: "yearly", priority: "0.2" },
  { path: "/terms", changefreq: "yearly", priority: "0.2" },
  { path: "/cookies", changefreq: "yearly", priority: "0.2" },
];

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildUrlset(entries: SitemapEntry[], base = SITE_URL): string {
  const urls = entries.map((e) =>
    [
      "  <url>",
      `    <loc>${escapeXml(base + e.path)}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      "  </url>",
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}

/** `files` are paths relative to the site root, e.g. "/sitemaps/static.xml". */
export function buildSitemapIndex(files: string[], base = SITE_URL): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...files.map((f) => `  <sitemap><loc>${escapeXml(base + f)}</loc></sitemap>`),
    "</sitemapindex>",
    "",
  ].join("\n");
}

/** Splits a list into consecutive chunks of at most `size` items. */
export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/** Date part (YYYY-MM-DD) of a timestamp, or undefined if missing/invalid. */
export function dateOnly(ts: string | null | undefined): string | undefined {
  if (!ts) return undefined;
  const m = /^\d{4}-\d{2}-\d{2}/.exec(ts);
  return m ? m[0] : undefined;
}

export interface NewsSitemapItem { path: string; title: string; publishedAt: string; language: string }

/** Stories first published in the last 48 hours (Google News sitemap rule). */
export function recentNews<T extends { published_at: string | null }>(rows: T[], now = Date.now()): T[] {
  return rows.filter((r) => r.published_at && now - Date.parse(r.published_at) <= 48 * 3600 * 1000 && Date.parse(r.published_at) <= now);
}

export function buildNewsSitemap(items: NewsSitemapItem[], base = SITE_URL, publication = "BusinessHub.cy"): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">',
    ...items.map((i) => [
      "  <url>", `    <loc>${escapeXml(base + i.path)}</loc>`, "    <news:news>",
      `      <news:publication><news:name>${escapeXml(publication)}</news:name>` + `<news:language>${i.language}</news:language></news:publication>`,
      `      <news:publication_date>${i.publishedAt}</news:publication_date>`, `      <news:title>${escapeXml(i.title)}</news:title>`,
      "    </news:news>", "  </url>"].join("\n")),
    "</urlset>", "",
  ].join("\n");
}

/** Public Academy URLs: live programmes and their live lessons only (both must be published and past their publish date). */
export function academyEntries(programmes: { id: string; slug: string; status: string; publish_at: string | null; updated_at?: string | null }[], lessons: { programme_id: string; slug: string; status: string; publish_at: string | null; updated_at?: string | null }[], now = new Date()): SitemapEntry[] {
  const live = (r: { status: string; publish_at: string | null }) => r.status === "published" && (!r.publish_at || new Date(r.publish_at) <= now);
  const out: SitemapEntry[] = [];
  for (const p of programmes.filter(live)) {
    out.push({ path: `/financial-literacy/academy/${p.slug}`, lastmod: p.updated_at?.slice(0, 10), changefreq: "monthly", priority: "0.6" });
    for (const l of lessons.filter((x) => x.programme_id === p.id && live(x))) out.push({ path: `/financial-literacy/academy/${p.slug}/${l.slug}`, lastmod: l.updated_at?.slice(0, 10), changefreq: "monthly", priority: "0.5" });
  }
  return out;
}
