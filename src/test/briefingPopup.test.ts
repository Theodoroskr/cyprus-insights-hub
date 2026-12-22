import { describe, expect, it } from "vitest";
import { POPUP_SNOOZE_DAYS, SUBSCRIBED, shouldShowBriefingPopup } from "@/lib/briefingPopup";
import { DEFAULT_LEVEL } from "@/lib/consent";

const DAY = 86_400_000;
const now = Date.UTC(2026, 11, 22);

describe("homepage briefing pop-up", () => {
  it("waits until the cookie notice has been answered", () => {
    expect(shouldShowBriefingPopup(null, null, now)).toBe(false);
  });
  it("shows to a first-time visitor who answered the cookie notice", () => {
    expect(shouldShowBriefingPopup(null, DEFAULT_LEVEL, now)).toBe(true);
  });
  it("never shows again after signing up", () => {
    expect(shouldShowBriefingPopup(SUBSCRIBED, DEFAULT_LEVEL, now + 365 * DAY)).toBe(false);
  });
  it("stays away for 14 days after being closed, then returns", () => {
    expect(POPUP_SNOOZE_DAYS).toBe(14);
    expect(shouldShowBriefingPopup(String(now - 13 * DAY), DEFAULT_LEVEL, now)).toBe(false);
    expect(shouldShowBriefingPopup(String(now - 14 * DAY), DEFAULT_LEVEL, now)).toBe(true);
  });
});
