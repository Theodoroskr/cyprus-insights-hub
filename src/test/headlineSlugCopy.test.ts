import { describe, it, expect } from "vitest";
import { headlineSlug } from "@/lib/articleUrl";
import { headlineSlug as edgeSlug } from "../../supabase/functions/_shared/headlineSlug";

describe("story address used by search-engine pings", () => {
  it("matches the address the site itself uses, so Google is never sent a redirect", () => {
    for (const t of ["Multimarine showcases Cyprus' ship repair capabilities at Limassol Port", "Τράπεζα & ΑΕ", "Press Release: Cyprus inflation falls to 1.2%", "Transcript – IMF briefing on Egypt", "", null])
      expect(edgeSlug(t)).toBe(headlineSlug(t));
  });
});
