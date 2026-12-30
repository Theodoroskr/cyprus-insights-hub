import { describe, expect, it } from "vitest";
import { bannerPathOf, isLive } from "../../supabase/functions/banner-image/rules";

describe("campaign image delivery", () => {
  const now = new Date("2026-12-30T12:00:00Z");
  const b = { is_active: true, starts_at: null, ends_at: null };
  it("serves only active banners inside their dates", () => {
    expect(isLive(b, now)).toBe(true);
    expect(isLive({ ...b, is_active: false }, now)).toBe(false);
    expect(isLive({ ...b, ends_at: "2026-12-29T00:00:00Z" }, now)).toBe(false);
    expect(isLive({ ...b, starts_at: "2027-01-01T00:00:00Z" }, now)).toBe(false);
  });
  it("accepts plain file paths only", () => {
    expect(bannerPathOf("/banner-image/house/blend-728x90.jpg")).toBe("house/blend-728x90.jpg");
    expect(bannerPathOf("/banner-image/../secret")).toBeNull();
    expect(bannerPathOf("/banner-image/%25")).toBeNull();
  });
});
