/** Card hooks: who a story is for, the key number it carries, and the topics a reader can follow. Rule-based, never invented. */
export interface StoryInput { title: string; summary?: string | null; tags?: string[] | null; vertical?: string | null }

export const ROLE_RULES: { label: string; vertical?: string[]; words: RegExp }[] = [
  { label: "For CFOs", words: /\b(interest rate|ecb|bond|tax|vat|earnings|profit|revenue|dividend|loan|credit|inflation|budget|financing)\b/i },
  { label: "Compliance", vertical: ["compliance", "regtech"], words: /\b(aml|sanction|cysec|mokas|kyc|fine|penalt|licen[cs]e|regulat|directive|dora|mica|gdpr)\w*/i },
  { label: "Founders", vertical: ["fintech"], words: /\b(startup|funding round|investor|venture|seed|grant|accelerator|founder)\b/i },
  { label: "Property", words: /\b(real estate|property|propert|housing|construction|land registry|rent)\w*/i },
  { label: "Tourism", vertical: ["tourism"], words: /\b(tourism|tourist|hotel|arrivals|airline|airport)\b/i },
  { label: "Energy", vertical: ["energy"], words: /\b(energy|electricity|solar|gas|eac|renewable)\b/i },
];

export function storyRoles(s: StoryInput, max = 2): string[] {
  const text = `${s.title} ${s.summary ?? ""} ${(s.tags ?? []).join(" ")}`;
  return ROLE_RULES.filter((r) => (s.vertical && r.vertical?.includes(s.vertical)) || r.words.test(text)).map((r) => r.label).slice(0, max);
}

/** First money/percent figure written in the headline, else the summary. Returns null when none is stated. */
export function keyMetric(s: StoryInput): string | null {
  const re = /(?:[€$£]\s?\d[\d,.]*\s?(?:bn|billion|m|million|k)?\b|\d[\d,.]*\s?(?:bn|billion|million|m)?\s?(?:euros?|EUR)\b|[+-−]?\d+(?:[.,]\d+)?\s?%)/i;
  for (const t of [s.title, s.summary ?? ""]) {
    const m = t.match(re);
    if (m) return m[0].replace(/\s+/g, " ").trim();
  }
  return null;
}

export const FOLLOW_TOPICS: { key: string; label: string; words: RegExp }[] = [
  { key: "cysec", label: "CySEC", words: /\bcysec\b/i },
  { key: "central-bank", label: "Central Bank", words: /central bank of cyprus|\bcbc\b|\becb\b/i },
  { key: "sanctions", label: "Sanctions & AML", words: /\b(sanction|aml|mokas|money laundering)\w*/i },
  { key: "real-estate", label: "Real Estate", words: /\b(real estate|property|housing)\b/i },
  { key: "banking", label: "Banking", words: /\b(bank of cyprus|hellenic bank|eurobank|banking)\b/i },
  { key: "energy", label: "Energy", words: /\b(energy|electricity|renewable)\b/i },
  { key: "tourism", label: "Tourism", words: /\b(tourism|hotel|arrivals)\b/i },
  { key: "funding", label: "Funding & Grants", words: /\b(grant|subsid|funding)\w*/i },
];

export function storyTopics(s: StoryInput, max = 2) {
  const text = `${s.title} ${s.summary ?? ""} ${(s.tags ?? []).join(" ")}`;
  return FOLLOW_TOPICS.filter((t) => t.words.test(text) || s.vertical === t.key).slice(0, max);
}

const VERTICAL_KICKER: Record<string, string> = {
  fintech: "FinTech", compliance: "Compliance", regtech: "RegTech", energy: "Energy", tourism: "Tourism",
  real_estate: "Property", realestate: "Property", property: "Property", banking: "Banking", markets: "Markets",
  finance: "Finance", business: "Business", general: "Business", legal: "Legal", regulation: "Regulation",
};
/** Editorial/internal tags that must never be shown to readers as a topic. */
const HIDDEN_TAG = /featured|greece-related|press release|possible duplicate|test/i;

/** Small uppercase line above a headline: the story's section, plus its first real topic tag. */
export function storyKicker(s: { vertical?: string | null; tags?: string[] | null }): string {
  const section = (s.vertical && VERTICAL_KICKER[s.vertical]) || "";
  const tag = (s.tags ?? []).find((t) => t && t.length <= 24 && !HIDDEN_TAG.test(t) && t.toLowerCase() !== section.toLowerCase());
  return [section, tag].filter(Boolean).join(" · ");
}

/** Whole minutes to read at 200 words per minute, counting summary, briefing fields and body. */
export function readingMinutes(s: { summary?: string | null; what_happened?: string | null; why_it_matters?: string | null; what_to_do?: string | null; body_markdown?: string | null }): number {
  const words = [s.summary, s.what_happened, s.why_it_matters, s.what_to_do, s.body_markdown].filter(Boolean).join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/** Minutes to read a preview: the stored full-text count, else counted from a loaded body; null when there is no full text. */
export function storyMinutes(s: { reading_minutes?: number | null; body_markdown?: string | null } & Parameters<typeof readingMinutes>[0]): number | null {
  if (typeof s.reading_minutes === "number") return s.reading_minutes;
  if (s.body_markdown && s.body_markdown.trim()) return readingMinutes(s);
  return null;
}
