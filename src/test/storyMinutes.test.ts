import { describe, it, expect } from "vitest";
import { storyMinutes } from "@/lib/storyHooks";

describe("storyMinutes", () => {
  it("uses the stored full-text count", () => {
    expect(storyMinutes({ reading_minutes: 4, summary: "short" })).toBe(4);
  });
  it("counts a loaded body at 200 words a minute", () => {
    expect(storyMinutes({ body_markdown: Array(450).fill("word").join(" ") })).toBe(3);
  });
  it("shows nothing when there is no full text", () => {
    expect(storyMinutes({ summary: "A summary only" })).toBeNull();
    expect(storyMinutes({ reading_minutes: null, body_markdown: "  " })).toBeNull();
  });
});
