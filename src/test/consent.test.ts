import { describe, it, expect } from "vitest";
import { allowsAdvertising, allowsAnalytics, parseConsent, DEFAULT_LEVEL } from "@/lib/consent";

describe("cookie consent tiers", () => {
  it("pre-selects the most private tier", () => expect(DEFAULT_LEVEL).toBe("essential"));
  it("Platinum allows no analytics or ads", () => {
    expect(allowsAnalytics("essential")).toBe(false);
    expect(allowsAdvertising("essential")).toBe(false);
  });
  it("Gold allows analytics but not ads", () => {
    expect(allowsAnalytics("analytics")).toBe(true);
    expect(allowsAdvertising("analytics")).toBe(false);
  });
  it("Silver allows both", () => {
    expect(allowsAnalytics("all")).toBe(true);
    expect(allowsAdvertising("all")).toBe(true);
  });
  it("unknown stored values mean no choice yet", () => {
    expect(parseConsent("yes")).toBeNull();
    expect(allowsAnalytics(parseConsent(null))).toBe(false);
  });
});
