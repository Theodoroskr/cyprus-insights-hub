import { describe, it, expect } from "vitest";
import { keyMetric, storyRoles, storyTopics } from "@/lib/storyHooks";

describe("story hooks", () => {
  it("takes the number written in the headline", () => expect(keyMetric({ title: "Bank posts €42m profit" })).toBe("€42m"));
  it("falls back to the summary", () => expect(keyMetric({ title: "Prices rise", summary: "up 3.2% on the year" })).toBe("3.2%"));
  it("shows no number when none is stated", () => expect(keyMetric({ title: "CySEC warns investors" })).toBeNull());
  it("tags compliance stories for compliance teams", () => expect(storyRoles({ title: "CySEC fines broker" })).toContain("Compliance"));
  it("offers to follow the regulator named", () => expect(storyTopics({ title: "CySEC fines broker" }).map((t) => t.key)).toContain("cysec"));
});
