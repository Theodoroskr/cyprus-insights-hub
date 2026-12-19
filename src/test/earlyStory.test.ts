import { afterEach, describe, expect, it } from "vitest";
import { clearEarlyStory, earlyStory, storyIdFromPath } from "@/lib/earlyStory";
import { FLAG_COUNTRIES, flagArt } from "@/lib/storyFlags";

const ID = "3f2b1c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d";

describe("early story request", () => {
  afterEach(() => { delete window.__earlyStory; });

  it("recognises only story addresses", () => {
    expect(storyIdFromPath(`/article/${ID}`)).toBe(ID);
    expect(storyIdFromPath(`/article/${ID.toUpperCase()}/some-headline`)).toBe(ID);
    expect(storyIdFromPath("/article/not-an-id")).toBeNull();
    expect(storyIdFromPath(`/sponsored/${ID}`)).toBeNull();
  });

  it("hands the early story only to its own page, and not again once shown", async () => {
    window.__earlyStory = { id: ID, row: Promise.resolve({ id: ID, title: "T" }) };
    expect(earlyStory("11111111-1111-4111-8111-111111111111")).toBeNull();
    await expect(earlyStory(ID)).resolves.toEqual({ id: ID, title: "T" });
    clearEarlyStory();
    expect(earlyStory(ID)).toBeNull();
  });
});

describe("flag pictures", () => {
  it("every recognised country still has a flag", () => {
    for (const code of FLAG_COUNTRIES) expect(flagArt([code]), code).not.toBeNull();
  });
});
