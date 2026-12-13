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
  },
  required: ["what_happened", "why_it_matters", "what_to_do", "summary", "tags", "seo_title"],
  additionalProperties: false,
};

export function parseIntelligence(value: unknown) {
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
    tags: tags.filter((t, i, all) => t.trim() && all.findIndex((other) => other.trim().toLowerCase() === t.trim().toLowerCase()) === i).map((t) => t.trim()),
  };
}