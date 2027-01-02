import { countryRiskPath } from "../src/lib/countryRisk";
// Runs before `vite build` (prebuild hook); writes public/sitemap.xml (index)
// and public/sitemaps/*.xml so every sitemap URL lives on the site's own domain.
// If the database can't be reached, the existing files are left untouched.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "fs";
import { resolve } from "path";
import { GREECE_NEWS_SITEMAP_PATH, GREECE_SITEMAP_PATH, greeceBase, greeceNewsSitemap, greeceSitemap, robotsWithSitemaps, type GreeceRow } from "../src/lib/greeceFeeds";
import {
  COMPANIES_PER_SITEMAP,
  SITE_URL,
  STATIC_ENTRIES,
  academyEntries,
  buildSitemapIndex,
  buildUrlset,
  buildNewsSitemap,
  recentNews,
  chunk,
  dateOnly,
  type SitemapEntry,
} from "../src/lib/sitemap";
import { indexableCompanies } from "./indexableCompanies";
import { publicJobs } from "./publicJobs";
import { jobsAppPath } from "../src/lib/jobs";
import { articlePath } from "../src/lib/articleUrl";

function readEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  const file = resolve(".env");
  if (existsSync(file)) {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?\s*$/.exec(line);
      if (m) env[m[1]] = m[2];
    }
  }
  return { ...env, ...(process.env as Record<string, string>) };
}

const env = readEnv();
const API_URL = env.VITE_SUPABASE_URL;
const API_KEY = env.VITE_SUPABASE_PUBLISHABLE_KEY;

async function fetchAll<T>(table: string, query: string): Promise<T[]> {
  const rows: T[] = [];
  const PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    const res = await fetch(`${API_URL}/rest/v1/${table}?${query}`, {
      headers: {
        apikey: API_KEY,
        Authorization: `Bearer ${API_KEY}`,
        Range: `${from}-${from + PAGE - 1}`,
      },
    });
    if (!res.ok) throw new Error(`${table}: HTTP ${res.status} ${await res.text()}`);
    const batch = (await res.json()) as T[];
    rows.push(...batch);
    if (batch.length < PAGE) return rows;
  }
}

async function main() {
  if (!API_URL || !API_KEY) throw new Error("database URL/key not set");

  const [articles, stories, resources, companies, announcements, complianceItems, tourDests, tourPlaces, greeceRows, greeceOrgs] = await Promise.all([
    // Cyprus Edition stories; Greece-only stories go in the Greece sitemap below.
    fetchAll<{ id: string; title: string; published_at: string | null }>(
      "cna_articles",
      "select=id,title,published_at&status=eq.published&edition=cs.{cy}&order=published_at.desc.nullslast,id.asc",
    ),
    fetchAll<{ slug: string; article_type: string; published_at: string | null }>(
      "directory_articles",
      "select=slug,article_type,published_at&is_published=eq.true&order=published_at.desc.nullslast,id.asc",
    ),
    fetchAll<{ slug: string }>("resources", "select=slug&is_published=eq.true&order=slug.asc"),
    // Only companies that also get their own page head at publish (see generate-page-heads.ts).
    indexableCompanies(fetchAll),
    fetchAll<{ slug: string; updated_at: string | null }>(
      "company_announcements",
      "select=slug,updated_at&status=eq.published&order=source_published_at.desc.nullslast,id.asc",
    ).catch(() => [] as { slug: string; updated_at: string | null }[]),
    fetchAll<{ slug: string; updated_at: string | null }>(
      "compliance_items",
      "select=slug,updated_at&status=eq.published&slug=not.is.null&order=publication_date.desc.nullslast,id.asc",
    ).catch(() => [] as { slug: string; updated_at: string | null }[]),
    fetchAll<{ slug: string; updated_at: string | null }>("tour_destinations", "select=slug,updated_at&status=eq.published&order=slug.asc")
      .catch(() => [] as { slug: string; updated_at: string | null }[]),
    fetchAll<{ slug: string; updated_at: string | null }>("tour_listings", "select=slug,updated_at&status=eq.published&order=slug.asc")
      .catch(() => [] as { slug: string; updated_at: string | null }[]),
    fetchAll<GreeceRow>(
      "cna_articles",
      "select=id,title,title_el,summary,summary_el,image_url,published_at,gr_section&status=eq.published&edition=cs.{gr}&order=published_at.desc.nullslast,id.asc",
    ),
    fetchAll<{ slug: string }>("organisations", "select=slug&country=eq.GR&order=slug.asc").catch(() => [] as { slug: string }[]),
  ]);

  const [acProgs, acLessons] = await Promise.all([
    fetchAll<{ id: string; slug: string; status: string; publish_at: string | null; updated_at: string | null }>("academy_programmes", "select=id,slug,status,publish_at,updated_at&order=sort_order.asc").catch(() => []),
    fetchAll<{ programme_id: string; slug: string; status: string; publish_at: string | null; updated_at: string | null }>("academy_lessons", "select=programme_id,slug,status,publish_at,updated_at&order=sort_order.asc").catch(() => []),
  ]);
  const cpiCountries = await fetchAll<{ country_name: string }>("cpi_results", "select=country_name&status=eq.published&order=country_name.asc").catch(() => []);
  const staticEntries: SitemapEntry[] = [
    ...STATIC_ENTRIES,
    ...[...new Set(cpiCountries.map((c) => c.country_name))].map((n) => ({ path: countryRiskPath(n), changefreq: "weekly" as const, priority: "0.6" })),
    ...academyEntries(acProgs, acLessons),
    ...resources.map((r) => ({ path: `/resources/${encodeURIComponent(r.slug)}`, changefreq: "monthly" as const, priority: "0.6" })),
  ];

  // Vacancies anyone can read: launched countries only, never closed, expired or test ones.
  const jobEntries: SitemapEntry[] = (await Promise.all((await publicJobs(API_URL, API_KEY)).map(async ({ edition, jobs }) => [
    { path: jobsAppPath(edition), changefreq: "daily" as const, priority: "0.8" },
    ...jobs.map((j) => ({ path: jobsAppPath(edition, j.slug), lastmod: dateOnly(j.published_at), changefreq: "weekly" as const, priority: "0.7" })),
  ]))).flat();

  const articleEntries: SitemapEntry[] = [
    ...stories
      .filter((s) => s.slug)
      .map((s) => ({
        path: `/${s.article_type === "interview" ? "interviews" : "news"}/${encodeURIComponent(s.slug)}`,
        lastmod: dateOnly(s.published_at),
        changefreq: "monthly" as const,
        priority: "0.7",
      })),
    ...articles.map((a) => ({
      path: articlePath(a.id, a.title),
      lastmod: dateOnly(a.published_at),
      changefreq: "monthly" as const,
      priority: "0.6",
    })),
    ...announcements.map((a) => ({
      path: `/company-announcements/${encodeURIComponent(a.slug)}`,
      lastmod: dateOnly(a.updated_at),
      changefreq: "monthly" as const,
      priority: "0.6",
    })),
    ...tourDests.map((d) => ({ path: `/explore/${encodeURIComponent(d.slug)}`, lastmod: dateOnly(d.updated_at), changefreq: "weekly" as const, priority: "0.6" })),
    ...tourPlaces.map((d) => ({ path: `/explore/place/${encodeURIComponent(d.slug)}`, lastmod: dateOnly(d.updated_at), changefreq: "monthly" as const, priority: "0.6" })),
    ...complianceItems.map((c) => ({
      path: `/compliance/regulatory-updates/${encodeURIComponent(c.slug)}`,
      lastmod: dateOnly(c.updated_at),
      changefreq: "monthly" as const,
      priority: "0.6",
    })),
  ];

  const companyChunks = chunk(
    [...new Set(companies.map((c) => c.slug))].sort(),
    COMPANIES_PER_SITEMAP,
  );

  const outDir = resolve("public/sitemaps");
  if (existsSync(outDir)) {
    for (const f of readdirSync(outDir)) if (f.endsWith(".xml")) rmSync(resolve(outDir, f));
  } else {
    mkdirSync(outDir, { recursive: true });
  }

  const files: string[] = [];
  const write = (name: string, xml: string) => {
    writeFileSync(resolve(outDir, name), xml);
    files.push(`/sitemaps/${name}`);
  };

  write("static.xml", buildUrlset(staticEntries));
  if (jobEntries.length) write("jobs.xml", buildUrlset(jobEntries));
  write("articles.xml", buildUrlset(articleEntries));
  companyChunks.forEach((slugs, i) =>
    write(
      `companies-${i + 1}.xml`,
      buildUrlset(slugs.map((s) => ({ path: `/directory/company/${encodeURIComponent(s)}`, changefreq: "monthly", priority: "0.4" }))),
    ),
  );

  // Stories are stored in English (Greek sources are translated), so language is "en".
  const fresh = recentNews(articles).map((a) => ({ path: articlePath(a.id, a.title), title: a.title, publishedAt: a.published_at!, language: "en" }));
  writeFileSync(resolve("public/news-sitemap.xml"), buildNewsSitemap(fresh));
  console.log(`news sitemap written: ${fresh.length} stories from the last 48 hours`);

  writeFileSync(resolve("public/sitemap.xml"), buildSitemapIndex(files));

  // Greece edition: its own sitemap + Google News sitemap, listed in robots.txt.
  writeFileSync(resolve(`public${GREECE_SITEMAP_PATH}`), greeceSitemap(greeceRows, greeceOrgs.map((o) => o.slug)));
  writeFileSync(resolve(`public${GREECE_NEWS_SITEMAP_PATH}`), greeceNewsSitemap(greeceRows));
  const robotsFile = resolve("public/robots.txt");
  writeFileSync(robotsFile, robotsWithSitemaps(readFileSync(robotsFile, "utf8"), [
    `${SITE_URL}/sitemap.xml`,
    `${SITE_URL}/news-sitemap.xml`,
    `${greeceBase()}${GREECE_SITEMAP_PATH}`,
    `${greeceBase()}${GREECE_NEWS_SITEMAP_PATH}`,
  ]));
  console.log(`greece sitemap written: ${greeceRows.length} stories, ${greeceOrgs.length} organisations`);
  console.log(
    `sitemap written: ${staticEntries.length} pages, ${articleEntries.length} articles, ${companies.length} companies in ${files.length} files`,
  );
}

main().catch((err) => {
  console.warn(`sitemap not regenerated, keeping existing files: ${err instanceof Error ? err.message : err}`);
});
