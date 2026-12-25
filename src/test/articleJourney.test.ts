import { describe, expect, it } from "vitest";
import { articleTopics, journeyActions, journeyStoryHref, pickJourneyStories } from "@/lib/articleJourney";

describe("article reading journeys", () => {
  it("offers funding and company search for a funding article", () => {
    expect(journeyActions(articleTopics({ id: "f", title: "Cyprus business grants" }), "en").map(a => a.path)).toEqual(["/funding", "/directory"]);
  });
  it("offers regulatory updates for compliance", () => {
    expect(journeyActions(articleTopics({ id: "c", title: "Updated manual", vertical: "compliance" }), "en").map(a => a.path)).toEqual(["/compliance/regulatory-updates"]);
  });
  it("offers corridor coverage only when both countries are in the story metadata", () => {
    expect(articleTopics({ id: "g", title: "Greece–Cyprus business cooperation" })).toContain("corridor");
    expect(articleTopics({ id: "g", title: "Greek business activity" })).not.toContain("corridor");
    expect(articleTopics({ id: "g", title: "Cyprus business activity" })).not.toContain("corridor");
  });
  it("recognises Greek funding and corridor text", () => {
    expect(articleTopics({ id: "g", title: "Χρηματοδότηση συνεργασιών Ελλάδας–Κύπρου" })).toEqual(["funding", "corridor"]);
  });
  it("keeps related stories relevant and excludes self and duplicates", () => {
    const current = { id: "f", title: "Cyprus grants" };
    const result = pickJourneyStories(current, [current, { id: "a", title: "Sports results" }, { id: "b", title: "EU funding" }, { id: "d", title: "EU funding" }]);
    expect(result.map(s => s.id)).toEqual(["b"]);
  });
  it("preserves Greek on related story links", () => {
    expect(journeyStoryHref({ id: "b", title: "EU funding" }, "el")).toBe("/article/b/eu-funding?lang=el");
  });
  it("does not add calls to action to unrelated stories", () => {
    expect(journeyActions(articleTopics({ id: "x", title: "Sports results" }), "en")).toEqual([]);
  });
  it("does not duplicate company search for funding corridor stories", () => {
    expect(journeyActions(["funding", "corridor"], "el").filter(a => a.path === "/directory")).toHaveLength(1);
  });
});
