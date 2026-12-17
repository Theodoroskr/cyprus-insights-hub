/** One sector catalogue for directory browsing, routes, sitemap and publish-time heads. */
export const DIRECTORY_SECTORS = [
  { code: "47", slug: "retail-trade", label: "Retail Trade" },
  { code: "70", slug: "management-consulting", label: "Management Consulting" },
  { code: "46", slug: "wholesale-trade", label: "Wholesale Trade" },
  { code: "43", slug: "construction", label: "Construction" },
  { code: "56", slug: "food-beverage", label: "Food & Beverage" },
  { code: "62", slug: "it-software", label: "IT & Software" },
  { code: "41", slug: "building-development", label: "Building Development" },
  { code: "64", slug: "financial-services", label: "Financial Services" },
  { code: "86", slug: "healthcare", label: "Healthcare" },
  { code: "69", slug: "legal-accounting", label: "Legal & Accounting" },
  { code: "68", slug: "real-estate", label: "Real Estate" },
  { code: "71", slug: "architecture-engineering", label: "Architecture & Engineering" },
  { code: "85", slug: "education", label: "Education" },
  { code: "96", slug: "personal-services", label: "Personal Services" },
  { code: "45", slug: "motor-vehicles", label: "Motor Vehicles" },
] as const;
export type DirectorySector = typeof DIRECTORY_SECTORS[number];
export const DIRECTORY_SEO = {
  title: "Cyprus Company Search & Business Directory — CySEC, Central Bank",
  description: "Search Cyprus companies by name, registration number, sector and district. Company profiles show status, activity and available CySEC and Central Bank of Cyprus licences.",
};
export function directorySector(slug: string | undefined): DirectorySector | undefined {
  return DIRECTORY_SECTORS.find((s) => s.slug === slug);
}
export function sectorPath(s: DirectorySector): string { return `/directory/sector/${s.slug}`; }
export function sectorSeo(s: DirectorySector) {
  return { title: `${s.label} Companies in Cyprus — Business Directory`,
    description: `Find ${s.label.toLowerCase()} companies in Cyprus by name and district. View registration details and available CySEC or Central Bank licence information.`,
    intro: `Browse Cyprus companies classified under ${s.label.toLowerCase()} (NACE division ${s.code}). Search by company name, narrow the list by district, and open a company profile for registration details and any recorded regulator licences.`,
  };
}
export function sectorNacePattern(s: DirectorySector): string { return `${s.code}%`; }
export function sectorPage(raw: string | null): number {
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : 1;
}
/** Direct ilike filters keep legal-name punctuation and treat typed wildcards literally. */
export function sectorSearchPattern(input: string): string {
  return `%${input.trim().replace(/[\\%_]/g, "\\$&")}%`;
}
