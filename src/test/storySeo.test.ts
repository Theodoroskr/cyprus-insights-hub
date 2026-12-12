import { describe, it, expect } from "vitest";
import { searchTitle, publicTags } from "@/lib/storySeo";
describe("searchTitle", () => {
  it("prefers the search headline", () => expect(searchTitle({ title: "IMF Staff Completes Mission", seo_title: "Botswana economy to grow 3% in 2026, IMF says" })).toBe("Botswana economy to grow 3% in 2026, IMF says"));
  it("falls back to the headline and keeps it within 65 characters", () => {
    const r = searchTitle({ title: "A very long headline that keeps going and going well past the sixty five character limit" });
    expect(r.length).toBeLessThanOrEqual(65); expect(r.endsWith(" ")).toBe(false);
  });
});
describe("publicTags", () => {
  it("merges capitalisation duplicates and drops edition words", () => expect(publicTags(["IMF", "Fiscal Policy", "imf", "global"])).toEqual(["IMF", "Fiscal Policy"]));
});
