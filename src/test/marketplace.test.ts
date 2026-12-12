import { describe, it, expect } from "vitest";
import { articleProblems, campaignWindow, creativeDeadline, creditSummary, firstBookableMonth, monthBookable, wordCount } from "@/lib/marketplace";
import { MENU_SECTIONS } from "@/config/siteSections";

const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");
const ok = { headline: "A headline", summary: words(50), body: words(300), category: "Business", company_name: "Acme", cover_url: "x", cover_caption: "c", cover_credit: "k" };

describe("marketplace article limits", () => {
  it("accepts limits at the edges", () => expect(articleProblems({ ...ok, body: words(900) })).toEqual([]));
  it("rejects a 101-character headline", () => expect(articleProblems({ ...ok, headline: "x".repeat(101) })).toContain("Headline must be 1–100 characters"));
  it("rejects a 51-word summary", () => expect(articleProblems({ ...ok, summary: words(51) }).length).toBe(1));
  it("rejects bodies under 300 or over 900 words", () => {
    expect(articleProblems({ ...ok, body: words(299) })).toContain("Body must be 300–900 words");
    expect(articleProblems({ ...ok, body: words(901) })).toContain("Body must be 300–900 words");
  });
  it("allows at most two extra images and two links", () =>
    expect(articleProblems({ ...ok, extra_images: [1, 2, 3], links: [1, 2, 3] }).length).toBe(2));
  it("counts words on whitespace", () => expect(wordCount("  one two\nthree ")).toBe(3));
});

describe("banner months (Europe/Nicosia)", () => {
  it("a winter month runs 00:00 1st to 00:00 next 1st, Cyprus time", () => {
    const w = campaignWindow("2027-01-01");
    expect(w.start.toISOString()).toBe("2026-12-31T22:00:00.000Z");
    expect(w.end.toISOString()).toBe("2027-01-31T22:00:00.000Z");
  });
  it("summer months use summer time", () => expect(campaignWindow("2027-07-01").start.toISOString()).toBe("2027-06-30T21:00:00.000Z"));
  it("current and past months are closed", () => {
    const now = new Date("2026-12-12T10:00:00Z");
    expect(firstBookableMonth(now)).toBe("2027-01-01");
    expect(monthBookable("2026-12-01", now, 5)).toBe(false);
  });
  it("late on 31 Dec Nicosia time is already January", () => expect(firstBookableMonth(new Date("2026-12-31T22:30:00Z"))).toBe("2027-02-01"));
  it("deadline is five business days before launch", () => {
    expect(creativeDeadline("2027-02-01", 5)).toBe("2027-01-25");
    expect(monthBookable("2027-02-01", new Date("2027-01-26T10:00:00Z"), 5)).toBe(false);
    expect(monthBookable("2027-02-01", new Date("2027-01-25T10:00:00Z"), 5)).toBe(true);
  });
});

describe("credits", () => {
  const now = new Date("2027-01-10T00:00:00Z");
  it("reserves on submit, consumes on publish, returns on rejection", () => {
    const lots = [{ id: "a", credits: 6, expires_at: "2027-12-01T00:00:00Z" }];
    const s = creditSummary(lots, [
      { lot_id: "a", status: "in_review" }, { lot_id: "a", status: "published" }, { lot_id: null, status: "rejected" },
    ], now);
    expect(s).toEqual({ available: 4, reserved: 1, used: 1 });
  });
  it("expired lots add nothing available but keep their reservation", () => {
    const s = creditSummary([{ id: "a", credits: 1, expires_at: "2027-01-01T00:00:00Z" }], [{ lot_id: "a", status: "in_review" }], now);
    expect(s).toEqual({ available: 0, reserved: 1, used: 0 });
  });
});

describe("marketplace navigation", () => {
  it("is reachable from the Menu drawer", () => {
    const marketplaceLinks = MENU_SECTIONS.flatMap((section) => section.links).filter((link) => link.href === "/marketplace");
    expect(marketplaceLinks).toHaveLength(1);
  });
});
