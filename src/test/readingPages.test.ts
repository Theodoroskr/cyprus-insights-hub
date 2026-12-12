import { describe, it, expect } from "vitest";
import { showNewsTicker } from "@/lib/readingPages";

describe("headline strip only off reading pages", () => {
  it("hides it on stories, Academy and calculators", () => {
    for (const p of ["/article/abc/some-title", "/news/x", "/financial-literacy/academy", "/financial-literacy/academy/aml-compliance-basics/lesson-1", "/financial-literacy/calculators", "/sme/tools"]) expect(showNewsTicker(p)).toBe(false);
  });
  it("keeps it on hub and section pages", () => {
    for (const p of ["/compliance", "/economy", "/directory", "/financial-literacy"]) expect(showNewsTicker(p)).toBe(true);
  });
});
