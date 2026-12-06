import { describe, it, expect } from "vitest";
import { buildPostMessage, buildPhotoCaption, storyText, withFollowersTag } from "../../supabase/functions/_shared/facebookPosting";

const a = { id: "a1", title: "Bank of Cyprus profits rise", summary: "Net profit grew.", what_happened: null } as never;
const count = (s: string) => s.split("@followers").length - 1;

describe("@followers on automatic Facebook posts", () => {
  it("ends every Facebook story post with @followers exactly once", () => {
    expect(buildPostMessage(a).endsWith("@followers")).toBe(true);
    expect(count(buildPhotoCaption(a))).toBe(1);
    expect(buildPhotoCaption(a).endsWith("@followers")).toBe(true);
    expect(count(withFollowersTag(withFollowersTag("x")))).toBe(1);
  });
  it("leaves the LinkedIn/X story text without it", () => {
    expect(count(storyText(a))).toBe(0);
  });
});
