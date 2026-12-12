import { describe, it, expect } from "vitest";
import { storyKicker, readingMinutes } from "@/lib/storyHooks";

describe("story kicker", () => {
  it("shows section and first real topic", () => {
    expect(storyKicker({ vertical: "fintech", tags: ["EnergyHub featured", "Payments"] })).toBe("FinTech · Payments");
  });
  it("never shows internal editor tags", () => {
    expect(storyKicker({ vertical: "energy", tags: ["Press release", "Greece-related"] })).toBe("Energy");
  });
});

describe("reading time", () => {
  it("rounds up at 200 words a minute", () => {
    expect(readingMinutes({ body_markdown: Array(401).fill("w").join(" ") })).toBe(3);
  });
  it("is at least one minute", () => {
    expect(readingMinutes({})).toBe(1);
  });
});
