import { describe, it, expect } from "vitest";
import { articlePath, headlineSlug, legacyHeadlineSlug, sponsoredPath } from "./articleUrl";
describe("articlePath", () => {
  it("adds the headline after the id", () =>
    expect(articlePath("ce2c8a9b", "AMLA identifies AML/CFT priorities for the review of MiCA"))
      .toBe("/article/ce2c8a9b/amla-identifies-aml-cft-priorities-for-the-review-of-mica"));
  it("keeps the plain id when there is no headline", () => expect(articlePath("abc", "")).toBe("/article/abc"));
  it("drops document labels so the address starts with the topic", () => {
    expect(headlineSlug("Press Release: Cyprus inflation falls to 1.2%")).toBe("cyprus-inflation-falls-to-1-2");
    expect(headlineSlug("Press Briefing Transcript: Julie Kozack, December 10")).toBe("julie-kozack-december-10");
    expect(headlineSlug("ANNOUNCEMENT - Bank of Cyprus dividend")).toBe("bank-of-cyprus-dividend");
  });
  it("leaves headlines alone when the label is part of the sentence", () => {
    expect(headlineSlug("Announcement-related trading halted on the CSE")).toBe("announcement-related-trading-halted-on-the-cse");
    expect(headlineSlug("Press Release:")).toBe("press-release");
  });
  it("still knows the earlier address of a story, so old links get a preview", () =>
    expect(legacyHeadlineSlug("Press Release: Cyprus inflation falls to 1.2%")).toBe("press-release-cyprus-inflation-falls-to-1-2"));
});
describe("sponsoredPath", () => {
  it("adds the headline after the id", () =>
    expect(sponsoredPath("22497e00", "How Cyprus Banks Are Leading the Green Finance Transition"))
      .toBe("/sponsored/22497e00/how-cyprus-banks-are-leading-the-green-finance-transition"));
  it("keeps the plain id when there is no headline", () => expect(sponsoredPath("abc", null)).toBe("/sponsored/abc"));
});
