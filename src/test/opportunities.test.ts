import { describe, it, expect } from "vitest";
import { daysLeft, deadlineStatus, grFundingTab, statusLine } from "@/lib/opportunities";

describe("opportunity status", () => {
  const today = "2026-12-13";
  it("marks calls closing within 14 days as closing soon", () => {
    expect(deadlineStatus({ deadline_date: "2026-12-27" }, today)).toBe("closing_soon");
    expect(deadlineStatus({ deadline_date: "2026-12-28" }, today)).toBe("open");
  });
  it("closed, upcoming and no-deadline calls", () => {
    expect(deadlineStatus({ deadline_date: "2026-12-12" }, today)).toBe("closed");
    expect(deadlineStatus({ opening_date: "2027-01-05", deadline_date: "2027-03-01" }, today)).toBe("upcoming");
    expect(deadlineStatus({ deadline_date: null }, today)).toBe("ongoing");
  });
  it("counts days left and says closes today", () => {
    expect(daysLeft("2026-12-20", today)).toBe(7);
    expect(statusLine({ deadline_date: today }, today, "en")).toBe("Closing soon · closes today");
  });
  it("reads the tab from the address", () => {
    expect(grFundingTab(new URLSearchParams("tab=closing"))).toBe("closing");
    expect(grFundingTab(new URLSearchParams("tab=x"))).toBe("open");
  });
});
