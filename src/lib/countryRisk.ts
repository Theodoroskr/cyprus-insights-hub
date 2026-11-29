// Country risk profile: five public pillars, each with its own source and date.
// Bands are BusinessHub's own reading of each official list or index (shown on the page).
import { ISO3_TO_ISO2 } from "./countryIso";

export type Level = "low" | "medium" | "high" | "unknown";
export type Lang = "en" | "el";
export type FatfCategory = "countermeasures" | "enhanced_due_diligence" | "increased_monitoring" | string;
export type SanctionsLevel = "none" | "targeted" | "comprehensive";

export type Pillars = {
  country_iso3: string;
  eu_high_risk: boolean | null; eu_source_url: string | null; eu_as_of: string | null;
  sanctions_level: SanctionsLevel | null; sanctions_programmes: string[]; sanctions_source_url: string | null; sanctions_as_of: string | null;
  basel_score: number | null; basel_rank: number | null; basel_total: number | null; basel_edition: string | null; basel_source_url: string | null;
};

export const COUNTRY_RISK_PATH = "/compliance/country-risk";
export const slugify = (name: string) =>
  name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const countryRiskPath = (name: string) => `${COUNTRY_RISK_PATH}/${slugify(name)}`;
export const iso2Of = (iso3: string) => ISO3_TO_ISO2[iso3] ?? null;

/** Call for action (blacklist) = high; increased monitoring (grey list) = medium; not listed = low. */
export function fatfLevel(category: FatfCategory | null | undefined, released: boolean): Level {
  if (!released) return "unknown";
  if (!category) return "low";
  return category === "increased_monitoring" ? "medium" : "high";
}
export const euLevel = (listed: boolean | null): Level => (listed == null ? "unknown" : listed ? "high" : "low");
export const sanctionsLevel = (s: SanctionsLevel | null): Level =>
  s == null ? "unknown" : s === "comprehensive" ? "high" : s === "targeted" ? "medium" : "low";
/** Basel AML Index 0–10 (higher = riskier): below 5 low, 5 to below 6.5 medium, 6.5+ high. */
export const baselLevel = (score: number | null): Level => (score == null ? "unknown" : score >= 6.5 ? "high" : score >= 5 ? "medium" : "low");
/** CPI 0–100 (higher = cleaner): 60+ low, 40–59 medium, below 40 high. */
export const cpiLevel = (score: number | null): Level => (score == null ? "unknown" : score >= 60 ? "low" : score >= 40 ? "medium" : "high");

const RANK: Record<Level, number> = { unknown: -1, low: 0, medium: 1, high: 2 };
/** Highest band among known pillars; unknown only when nothing is known. */
export function overallLevel(levels: Level[]): Level {
  return levels.reduce<Level>((a, b) => (RANK[b] > RANK[a] ? b : a), "unknown");
}
