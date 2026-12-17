import { searchTitle } from "../_shared/storySearchTitle.ts";

export const intelligenceParameters = {
  type: "object",
  properties: {
    what_happened: { type: "string" },
    why_it_matters: { type: "string" },
    what_to_do: { type: "string" },
    summary: { type: "string" },
    tags: { type: "array", items: { type: "string" } },
    seo_title: { type: "string", minLength: 1, maxLength: 65 },
    who_is_affected: { type: "string" },
    key_date: { type: "string" },
    key_date_label: { type: "string" },
  },
  required: ["what_happened", "why_it_matters", "what_to_do", "summary", "tags", "seo_title", "who_is_affected", "key_date", "key_date_label"],
  additionalProperties: false,
};

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const NOT_STATED = /^(n\/?a|none|not (stated|specified|applicable|mentioned)|unknown|-)\.?$/i;

/** A date counts only when the story text itself states it: day, month (name or number) and year together. */
export function dateStatedIn(text: string, iso: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return false;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return false;
  const name = `(?:${MONTHS[month - 1]}|${MONTHS[month - 1].slice(0, 3)})\\.?`;
  const d = `0?${day}(?:st|nd|rd|th)?`;
  return [
    `\\b${d}\\s+(?:of\\s+)?${name},?\\s+${year}\\b`,
    `\\b${name}\\s+${d},?\\s+${year}\\b`,
    `\\b0?${day}[./-]0?${month}[./-]${year}\\b`,
    `\\b${m[1]}-${m[2]}-${m[3]}\\b`,
  ].some((pattern) => new RegExp(pattern, "i").test(text));
}

/** Who a story affects and its upcoming deadline/effective date, kept only when the source states them; dates already past are dropped. */
function keyFacts(value: Record<string, unknown>, body: string, today = new Date().toISOString().slice(0, 10)) {
  const text = (key: string, max: number) => {
    const t = typeof value[key] === "string" ? (value[key] as string).trim() : "";
    return t && t.length <= max && !NOT_STATED.test(t) ? t : null;
  };
  const date = text("key_date", 10);
  const label = text("key_date_label", 60);
  const dated = !!date && !!label && date >= today && dateStatedIn(body, date);
  return { affected_parties: text("who_is_affected", 160), key_date: dated ? date : null, key_date_label: dated ? label : null };
}

export function parseIntelligence(value: unknown, body = "", today?: string) {
  if (!value || typeof value !== "object") throw new Error("Invalid intelligence card");
  const v = value as Record<string, unknown>;
  function text(key: string): string {
    const t = v[key];
    if (typeof t !== "string" || !t.trim()) throw new Error(`Missing ${key}`);
    return t.trim();
  }
  if (!Array.isArray(v.tags) || !v.tags.every((t) => typeof t === "string")) throw new Error("Invalid tags");
  const tags: string[] = v.tags;
  return {
    what_happened: text("what_happened"), why_it_matters: text("why_it_matters"),
    what_to_do: text("what_to_do"), summary: text("summary"),
    seo_title: searchTitle({ seo_title: text("seo_title") }),
    ...keyFacts(v, body, today),
    tags: tags.filter((t, i, all) => t.trim() && all.findIndex((other) => other.trim().toLowerCase() === t.trim().toLowerCase()) === i).map((t) => t.trim()),
  };
}