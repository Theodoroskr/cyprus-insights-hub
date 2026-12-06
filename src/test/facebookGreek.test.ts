import { describe, it, expect } from "vitest";
import { buildPhotoCaption, buildPostMessage } from "../../supabase/functions/_shared/facebookPosting";

const base = { id: "abc", title: "English title", summary: "English summary", what_happened: null, vertical: null, source_id: null, published_at: null };

describe("Facebook posts in Greek", () => {
  it("uses the Greek headline, Greek CTA and a Greek link", () => {
    const c = buildPhotoCaption({ ...base, title_el: "Ελληνικός τίτλος", summary_el: "Ελληνική περίληψη" });
    expect(c).toContain("Ελληνικός τίτλος");
    expect(c).toContain("Διαβάστε περισσότερα: https://bhubnetwork.com/article/abc?lang=el");
    expect(c).not.toContain("English title");
  });
  it("falls back to English when no Greek translation exists", () => {
    const c = buildPhotoCaption(base);
    expect(c).toContain("English title");
    expect(c).toContain("Read more: https://bhubnetwork.com/article/abc");
    expect(buildPostMessage(base)).toContain("@followers");
  });
});
