// Own title/description for each section page, written into that page's HTML at publish
// time so search robots (which read the HTML before the site's code runs) see a distinct
// page with a self-referencing canonical, not a copy of the homepage.
import { DIRECTORY_SECTORS, DIRECTORY_SEO, directorySector, sectorPath, sectorSeo } from "./directorySectors";
import { DIRECTORY_CITIES, cityPath, citySeo, directoryCity } from "./directoryCities";
import { escapeAttr, plainText } from "./storyPreview";
import { BLOG_SEO, BLOG_TOPICS } from "../../supabase/functions/_shared/blogRules";
import { EXECUTIVE_ROLES, executivePath, executiveSeo } from "./executive";
import { SITE_HOST } from "./edition";
import { companySeoText, companyStructuredData, type CompanySeo } from "../../supabase/functions/_shared/companySeo";
export { companySeoText } from "../../supabase/functions/_shared/companySeo";

const SITE = SITE_HOST;

export interface PageHead { path: string; title: string; description: string; image?: string; type?: string; robots?: string; jsonLd?: Record<string, unknown>; /** Public page text placed in the initial HTML (replaced when the app starts). */ bodyHtml?: string }

/** Publish-time head for internal search results (not in sitemaps, noindex in initial HTML). */
export const SEARCH_PAGE_HEAD: PageHead = {
  path: "/search",
  title: "Search | BusinessHub.cy",
  description: "Search companies, people, and articles in the Cyprus business directory.",
  robots: "noindex, follow",
};

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (t: string) => esc(t).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
/** Minimal Markdown (headings, bullets, bold, paragraphs) to HTML for crawler-visible previews. */
export function previewHtml(md: string): string {
  const out: string[] = []; let list = false;
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    const li = /^[-*] (.*)$/.exec(line) ?? /^\d+\. (.*)$/.exec(line);
    if (li) { if (!list) { out.push("<ul>"); list = true; } out.push(`<li>${inline(li[1])}</li>`); continue; }
    if (list) { out.push("</ul>"); list = false; }
    if (!line) continue;
    const h = /^(#{1,4}) (.*)$/.exec(line);
    out.push(h ? `<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>` : `<p>${inline(line)}</p>`);
  }
  if (list) out.push("</ul>");
  return out.join("");
}

/** Head + crawlable preview for a public Academy lesson. */
export function lessonHead(p: { slug: string; title_en: string }, l: { slug: string; title_en: string; summary_en: string; preview_en: string }): PageHead {
  const path = `/financial-literacy/academy/${p.slug}/${l.slug}`;
  return { path, type: "article", title: `${plainText(l.title_en, 80)} — ${plainText(p.title_en, 60)} | Financial Literacy Academy`, description: plainText(l.summary_en, 200),
    bodyHtml: `<main><h1>${esc(l.title_en)}</h1><p>${esc(l.summary_en)}</p>${previewHtml(l.preview_en || "")}<p><a href="/financial-literacy/academy/${p.slug}">${esc(p.title_en)}</a> · Register with your company email to continue.</p></main>` };
}
export function programmeHead(p: { slug: string; title_en: string; summary_en: string }, lessons: { slug: string; title_en: string }[]): PageHead {
  return { path: `/financial-literacy/academy/${p.slug}`, title: `${plainText(p.title_en, 80)} — Free Course | Financial Literacy Academy`, description: plainText(p.summary_en, 200),
    bodyHtml: `<main><h1>${esc(p.title_en)}</h1><p>${esc(p.summary_en)}</p><ol>${lessons.map((l) => `<li><a href="/financial-literacy/academy/${p.slug}/${l.slug}">${esc(l.title_en)}</a></li>`).join("")}</ol></main>` };
}
/** Share page for a programme's certificates: what social networks show when someone shares their certificate. */
export function certificateShareHead(p: { slug: string; title_en: string }): PageHead {
  return { path: `/financial-literacy/academy/certificate/share/${p.slug}`, title: `Certificate of completion: ${plainText(p.title_en, 80)} — BusinessHub Academy`,
    description: `Completed "${plainText(p.title_en, 80)}" at the BusinessHub Academy — free short courses for business owners and teams.`, image: `${SITE}/images/academy-certificate-share.png`,
    bodyHtml: `<main><h1>Certificate of completion: ${esc(p.title_en)}</h1><p><a href="/financial-literacy/academy/${p.slug}">Start this free programme</a></p></main>` };
}

const D = (path: string, title: string, description: string): [string, { title: string; description: string }] => [path, { title, description }];

export const SECTION_HEADS: Record<string, { title: string; description: string }> = Object.fromEntries([
  D("/directory", DIRECTORY_SEO.title, DIRECTORY_SEO.description),
  D("/directory/cysec-licensed-firms", "CySEC-Licensed Firms in Cyprus", "Investment firms and fund managers licensed by the Cyprus Securities and Exchange Commission, from the official register."),
  ...[undefined, ...EXECUTIVE_ROLES].map(r => D(executivePath(r?.slug), executiveSeo(r).title, executiveSeo(r).description)),
  D("/blog", BLOG_SEO.title, BLOG_SEO.description),
  D("/news", "Cyprus Business News & Insights", "The latest Cyprus business, finance, compliance, fintech and regtech news from official and trusted sources, in English."),
  D("/fintech", "FinTechHub — Cyprus Digital Finance News", "MiCA, DORA, AML and licensing news for Cyprus fintech and payments firms."),
  D("/compliance", "ComplianceHub — Cyprus AML, Sanctions & Regulatory Compliance", "Cyprus compliance news, AML and sanctions alerts, a regulatory calendar and practical guidance for compliance officers."),
  D("/compliance/regulatory-updates", "Cyprus Regulatory Updates — ComplianceHub", "Circulars, directives and announcements from Cyprus and EU regulators, each linked to the official document."),
  D("/compliance/sanctions", "Sanctions Updates for Cyprus Firms — ComplianceHub", "EU, UN and national sanctions changes relevant to Cyprus obliged entities."),
  D("/compliance/country-risk", "Country Risk Profiles — FATF, EU High-Risk, Sanctions, Basel AML, CPI", "Free country risk profiles for AML and KYC teams: FATF lists, EU high-risk third countries, sanctions programmes, Basel AML Index and CPI scores."),
  D("/compliance/deadlines", "Cyprus Compliance Deadlines — ComplianceHub", "Upcoming regulatory reporting and compliance deadlines for Cyprus firms."),
  D("/compliance/guidance", "Cyprus Compliance Guidance — ComplianceHub", "Official guidance and practical notes for Cyprus compliance officers."),
  D("/regtech", "RegTechHub — DORA, Cyber & RegTech in Cyprus", "DORA readiness, the RegTech vendor landscape, cyber and ICT risk for Cyprus regulated firms."),
  D("/sme", "SMEHub — News, Funding & Tools for Cyprus Small Businesses", "Business news, grants, tax deadlines and practical tools for small and medium-sized enterprises in Cyprus."),
  D("/energy", "EnergyHub.cy — Cyprus Energy News", "Cyprus energy news for business: electricity prices, solar and storage, the grid, regulation, projects, natural gas and efficiency."),
  D("/energy/news", "Energy News Archive — Cyprus | EnergyHub.cy", "Searchable archive of Cyprus energy news by topic: electricity, solar, grid, policy, projects, gas and efficiency."),
  D("/explore", "TourismHub — Explore Cyprus", "Officially sourced guide to Cyprus destinations, attractions, events and conference venues."),
  D("/explore/nicosia-countryside", "Nicosia City & Countryside — TourismHub", "Villages, sights and events in Nicosia city and countryside, with verified visitor details."),
  D("/explore/conference-venues", "Conference & Meeting Venues in Cyprus — TourismHub", "Hotels and venues in Cyprus with meeting rooms, capacities and quote requests."),
  D("/explore/news", "Tourism & Hospitality News — Cyprus | TourismHub", "Cyprus tourism and hospitality news: arrivals, hotels, airlines, grants and policy."),
  D("/interviews", "Interviews — Cyprus Business Leaders", "Interviews with Cyprus business, finance and policy leaders."),
  D("/trade", "Cyprus Trade & Import Analytics — CYSTAT Trade Data", "Cyprus import and export trends, top trading partners and product categories from official CYSTAT statistics."),
  D("/research/corruption-perceptions/cyprus", "Cyprus Corruption Perceptions Index 2025 — 55/100", "Cyprus scores 55/100 on Transparency International's Corruption Perceptions Index, seven points below the EU average. Trend, rank and benchmarks."),
  D("/research/corruption-perceptions/greece", "Ελλάδα: Δείκτης Αντίληψης Διαφθοράς 2025 — 50/100", "Η Ελλάδα στο 50/100 στον Δείκτη Αντίληψης Διαφθοράς της Transparency International, 12 μονάδες κάτω από τον μέσο όρο της ΕΕ."),
  D("/research/corruption-perceptions/global", "Global Corruption Perceptions Index 2025 — ranking and comparison", "Global average falls to 42/100 across 182 countries and territories. Search the ranking and compare country trends."),
  D("/real-estate", "Cyprus Real Estate Intelligence — Sales & Transfers", "Official Cyprus property sale contracts and transfers by district and month, from the Department of Lands and Surveys."),
  D("/tourism", "Cyprus Tourism Statistics — Arrivals by Month", "Monthly tourist arrivals to Cyprus by country of residence, from CYSTAT."),
  D("/intl", "Business intelligence across markets | BHub Network", "Company developments, investment, regulation, funding and official economic data across Cyprus, Greece and the EU."),
  D("/intl/markets", "Markets — International | BHub Network", "The latest from each market of the network — EU & International, Greece and Cyprus — with the Greece–Cyprus business brief."),
  D("/intl/companies", "Companies & investment — International | BHub Network", "Deals, company announcements, results and expansion across Cyprus, Greece and the EU."),
  D("/intl/fintech", "Fintech & payments — International | BHub Network", "Payments technology, digital finance, crypto-asset rules and the firms building them."),
  D("/intl/compliance", "Compliance & risk — International | BHub Network", "Financial crime, sanctions, cyber risk and enforcement — what changed and who it affects."),
  D("/intl/funding", "Funding & opportunities — International | BHub Network", "Open funding calls with deadlines, Greek public tenders and the latest funding news."),
  D("/intl/data", "Data & insights — International | BHub Network", "Official figures for Cyprus, Greece and the EU on the same basis, each with its source and date."),
  D("/economy", "Cyprus Economy Dashboard — Official Indicators", "Inflation, GDP, unemployment and other Cyprus economic indicators from CYSTAT and Eurostat."),
  D("/rankings", "Cyprus Rankings — Companies & Markets", "Rankings of Cyprus companies and markets built only from official data, each list sourced."),
  D("/funding", "Funding & Subsidies for Cyprus Businesses", "Open grants, subsidies and EU funding calls for Cyprus businesses, verified against official call documents."),
  D("/company-announcements", "Cyprus Company Announcements", "Disclosures and announcements from Cyprus listed and private companies, each linked to its filing."),
  D("/financial-literacy", "Financial Literacy Cyprus", "Practical money guides, research and tools for households and small businesses in Cyprus."),
  D("/financial-literacy/academy", "Financial Literacy Academy — Free Business Finance & AML Courses", "Free short courses for business owners and staff: business finance, cash flow, credit, digital safety, saving and investing, and AML compliance basics."),
  D("/sme/tools", "Free Business Finance Tools — Cash Runway, Late Payments, Funding Readiness", "Free calculators for small and medium businesses: cash flow runway, the cost of late-paying customers and a funding readiness checklist."),
  D("/financial-literacy/observatory", "Financial Literacy Observatory — Cyprus", "Research findings on financial literacy in Cyprus."),
  D("/financial-literacy/household", "Household Finances in Cyprus", "Household budgeting and money management for Cyprus residents."),
  D("/financial-literacy/cost-of-living", "Cost of Living in Cyprus", "Prices, inflation and cost-of-living data for Cyprus households."),
  D("/financial-literacy/credit", "Credit & Borrowing in Cyprus", "Loans, interest rates and responsible borrowing in Cyprus."),
  D("/financial-literacy/calculators", "Money Calculators — Financial Literacy Cyprus", "Loan, savings and budget calculators for Cyprus residents."),
  D("/financial-literacy/research", "Financial Literacy Research — Cyprus", "Studies and reports on financial literacy in Cyprus and the EU."),
  D("/financial-literacy/campaigns", "Financial Literacy Campaigns — Cyprus", "Public financial education campaigns in Cyprus."),
  D("/financial-literacy/methodology", "Methodology — Financial Literacy Cyprus", "How the Financial Literacy Cyprus figures and findings are sourced and checked."),
  D("/intelligence/mastercard", "Payments Intelligence — Cyprus", "Payments and consumer spending insights for Cyprus businesses."),
  D("/intelligence/mastercard/spendingpulse", "SpendingPulse — Cyprus Consumer Spending", "Consumer spending trends for Cyprus."),
  D("/open-data", "Open Data Sources — BusinessHub.cy", "The official Cyprus and EU datasets behind BusinessHub.cy dashboards, with licences and update checks."),
  D("/resources", "Resource Hub — Cyprus Business Guides & Reports", "Guides, glossaries, compliance tools and reports for doing business in Cyprus."),
  D("/privacy", "Privacy Policy — BusinessHub.cy", "How BusinessHub.cy collects, uses and protects your personal data."),
  D("/terms", "Terms of Service — BusinessHub.cy", "The terms that apply when you use BusinessHub.cy."),
  D("/cookies", "Cookie Policy — BusinessHub.cy", "Which cookies BusinessHub.cy uses and how to change your preferences."),
]);

const titleCase = (s: string) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** Head text for a fixed section page, including per-district pages. Null for the homepage/unknown. */
export function sectionHead(path: string): PageHead | null {
  const sectorMatch = /^\/directory\/sector\/([a-z-]+)$/.exec(path);
  if (sectorMatch) {
    const sector = directorySector(sectorMatch[1]);
    if (!sector) return null;
    const seo = sectorSeo(sector);
    return { path, title: seo.title, description: seo.description,
      bodyHtml: `<main><h1>${esc(sector.label)} Companies in Cyprus</h1><p>${esc(seo.intro)}</p><p>Sector classification is not a licence. Check available CySEC and Central Bank of Cyprus authorisations on company profiles and confirm current status with the official regulator.</p><p><a href="/directory">Cyprus Business Directory</a> · <a href="/directory/cysec-licensed-firms">CySEC-licensed firms</a></p><nav aria-label="Company sectors">${DIRECTORY_SECTORS.map((s) => `<a href="${sectorPath(s)}">${esc(s.label)}</a>`).join(" · ")}</nav></main>` };
  }
  const sectorLinks = `<nav aria-label="Company sectors">${DIRECTORY_SECTORS.map((s) => `<a href="${sectorPath(s)}">${esc(s.label)} companies</a>`).join(" · ")}</nav>`;
  const cityLinks = (skip?: string) => `<nav aria-label="Districts">${DIRECTORY_CITIES.filter((c) => c.slug !== skip).map((c) => `<a href="${cityPath(c)}">Companies in ${esc(c.label)}</a>`).join(" · ")}</nav>`;
  const h = SECTION_HEADS[path];
  if (path === "/directory") return { path, ...h,
    bodyHtml: `<main><h1>Cyprus Company Search &amp; Business Directory</h1><p>${esc(h.description)}</p><h2>Companies by district</h2>${cityLinks()}<h2>Companies by sector</h2>${sectorLinks}<p><a href="/directory/cysec-licensed-firms">CySEC-licensed firms</a></p></main>` };
  if (path.startsWith("/executive") && h) return { path, ...h, bodyHtml: `<main><h1>${esc(h.title)}</h1><p>${esc(h.description)}</p><nav>${EXECUTIVE_ROLES.map(r => `<a href="${executivePath(r.slug)}">${esc(r.label)}</a>`).join(" · ")}</nav></main>` };
  if (path === "/blog") return { path, ...h, bodyHtml: `<main><h1>Cyprus Business Blog</h1><p>${esc(h.description)}</p>${BLOG_TOPICS.map(t => `<section><h2>${esc(t.label)}</h2><p>${esc(t.description)}</p><a href="${t.href}">${esc(t.resource)}</a></section>`).join("")}</main>` };
  if (h) return { path, ...h };
  let m = /^\/directory\/city\/([a-z-]+)$/.exec(path);
  if (m) {
    const city = directoryCity(m[1]);
    if (!city) return null;
    const seo = citySeo(city);
    return { path, title: seo.title, description: seo.description,
      bodyHtml: `<main><h1>${esc(seo.heading)}</h1><p>${esc(seo.intro)}</p><p><a href="/directory">Cyprus company search</a> · <a href="/directory/cysec-licensed-firms">CySEC-licensed firms</a></p><h2>Other districts</h2>${cityLinks(city.slug)}<h2>Companies by sector</h2>${sectorLinks}</main>` };
  }
  m = /^\/real-estate\/([a-z-]+)$/.exec(path);
  if (m) return { path, title: `${titleCase(m[1])} Property Sales & Transfers — Cyprus Real Estate`, description: `Official property sale contracts and transfers in ${titleCase(m[1])} district, by month.` };
  return null;
}

export function companyHead(c: CompanySeo & { slug: string }): PageHead {
  const path = `/directory/company/${c.slug}`;
  return { path, ...companySeoText(c), jsonLd: companyStructuredData(c, `${SITE}${path}`) };
}

/** Copy of the built index.html with this page's own title, description, canonical and share tags. */
export function buildPageHtml(template: string, p: PageHead): string {
  const full = p.title.includes("BusinessHub.cy") || /Hub(\.cy)?\b/.test(p.title) ? p.title : `${p.title} | BusinessHub.cy`;
  const title = escapeAttr(full);
  const desc = escapeAttr(plainText(p.description) || "Cyprus business intelligence from BusinessHub.cy.");
  const url = escapeAttr(`${SITE}${p.path}`);
  const img = escapeAttr(p.image ?? `${SITE}/images/og-businesshub.png`);
  let html = template.replace(/\s*<meta data-rh="true"[^>]*>/g, "").replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  const tags = [
    `<meta data-rh="true" name="description" content="${desc}" />`,
    ...(p.robots ? [`<meta data-rh="true" name="robots" content="${escapeAttr(p.robots)}" />`] : []),
    `<link data-rh="true" rel="canonical" href="${url}" />`,
    `<meta data-rh="true" property="og:type" content="${p.type ?? "website"}" />`,
    `<meta data-rh="true" property="og:site_name" content="BusinessHub.cy" />`,
    `<meta data-rh="true" property="og:url" content="${url}" />`,
    `<meta data-rh="true" property="og:title" content="${title}" />`,
    `<meta data-rh="true" property="og:description" content="${desc}" />`,
    `<meta data-rh="true" property="og:image" content="${img}" />`,
    `<meta data-rh="true" name="twitter:card" content="summary_large_image" />`,
    `<meta data-rh="true" name="twitter:title" content="${title}" />`,
    `<meta data-rh="true" name="twitter:description" content="${desc}" />`,
  ].join("\n    ");
  if (p.jsonLd) {
    const json = JSON.stringify(p.jsonLd).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
    html = html.replace("</head>", `<script data-rh="true" type="application/ld+json">${json}</script>\n</head>`);
  }
  if (p.bodyHtml) html = html.replace('<div id="root"></div>', `<div id="root">${p.bodyHtml}</div>`);
  return html.replace("</head>", `    ${tags}\n  </head>`);
}

/** PostgREST filter for companies that get their own indexed page (licences or memberships). */
export const INDEXABLE_COMPANY_FILTER = "or=(cysec_licensed.eq.true,cbc_supervised.eq.true,icpac_registered.eq.true,bar_member.eq.true,cifa_member.eq.true)";
