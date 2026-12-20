import { isInternationalStory } from "./storyOrigin";
import type { StoryInput } from "./storyHooks";
export const EXECUTIVE_ROLES = [
  { slug: "cfo", label: "CFO", name: "Finance leaders", description: "Rates, tax, earnings, financing and the economic outlook.", words: ["interest rate", "ecb", "bond", "tax", "vat", "earnings", "profit", "revenue", "dividend", "inflation", "budget", "financing", "cfo"], links: [["/economy", "Economic indicators"], ["/rankings", "Companies & markets"]] },
  { slug: "mlro", label: "MLRO / CCO", name: "Compliance leaders", description: "AML, sanctions, regulatory changes and financial-crime risk.", words: ["aml", "sanction", "cysec", "mokas", "kyc", "regulat", "directive", "dora", "mica", "gdpr", "fatf", "mlro", "compliance"], links: [["/compliance/deadlines", "Regulatory deadlines"], ["/compliance", "ComplianceHub"]] },
  { slug: "cio-cto", label: "CIO / CTO", name: "Technology leaders", description: "Cybersecurity, AI, cloud infrastructure and digital transformation.", words: ["cyber", "artificial intelligence", "ai", "cloud", "data centre", "data center", "software", "digital transformation", "enisa", "cto", "cio", "dora"], links: [["/regtech", "Technology & ICT risk"], ["/greece/funding", "Funding & procurement"]] },
  { slug: "cmo", label: "CMO", name: "Marketing leaders", description: "Advertising, brands, consumer demand and the changing marketing landscape.", words: ["advertis", "marketing", "brand", "consumer sentiment", "consumer spending", "retail", "social media", "ad spending", "cmo"], links: [["/economy", "Economic outlook"], ["/tourism", "Tourism demand"]] },
  { slug: "ceo", label: "CEO / Founder", name: "Business leaders", description: "Strategy, acquisitions, investment, startup growth and funding opportunities.", words: ["acquisition", "merger", "startup", "funding", "venture", "seed", "grant", "accelerator", "founder", "ceo", "expansion", "investment"], links: [["/funding", "Funding & subsidies"], ["/directory", "Company directory"]] },
] as const;
export type ExecutiveRole = typeof EXECUTIVE_ROLES[number];
export function executiveRole(slug?: string) { return EXECUTIVE_ROLES.find(r => r.slug === slug); }
export function executivePath(slug?: string) { return slug ? `/executive/${slug}` : "/executive"; }
export function executiveRoles(story: StoryInput): ExecutiveRole[] {
  const text = `${story.title} ${story.summary ?? ""}`;
  return EXECUTIVE_ROLES.filter(r => r.words.some(w => new RegExp(`\\b${w}${["ai", "vat", "ecb", "cfo", "cio", "cto", "ceo", "cmo"].includes(w) ? "\\b" : "\\w*"}`, "i").test(text)));
}
export const EXECUTIVE_SEO = { title: "Executive Desk — CFO, MLRO, CIO, CMO & CEO News", description: "Business intelligence for finance, compliance, technology, marketing and business leaders across Cyprus, Greece and international markets." };
export function executiveSeo(role?: ExecutiveRole) { return role ? { title: `${role.label} News & Intelligence — Executive Desk`, description: `${role.description} Published business news for ${role.name.toLowerCase()} across Cyprus, Greece and international markets.` } : EXECUTIVE_SEO; }
/** Broad database candidates; final role checks apply word boundaries. */
export function executiveCandidateFilter(role?: ExecutiveRole) {
  const words = [...new Set((role ? [role] : EXECUTIVE_ROLES).flatMap(r => [...r.words]))];
  return words.flatMap(w => [`title.ilike.%${w}%`, `summary.ilike.%${w}%`]).join(",");
}

export function executiveMarket(s: StoryInput & { edition?: string[] | null }): "cy" | "gr" | "intl" {
  if (s.edition?.includes("gr")) return "gr";
  return isInternationalStory(s) ? "intl" : "cy";
}
