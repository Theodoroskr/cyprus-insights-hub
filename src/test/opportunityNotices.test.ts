import { describe, it, expect } from "vitest";
import { mapTed, mapWorldBank, tedDeadline, wbDate } from "../../supabase/functions/_shared/opportunityNotices";

describe("official tender parsers", () => {
  it("TED: earliest lot deadline, Greek title kept, euro total only", () => {
    const r = mapTed({ "publication-number": "1-2026", "notice-title": { ell: "Ελλάδα – Υπηρεσίες", eng: "Greece – Services" }, "buyer-name": { ell: ["Δήμος"] },
      "deadline-receipt-tender-date-lot": ["2027-02-01+02:00", "2027-01-15+02:00"], "estimated-value-lot": ["100", "50"], "estimated-value-cur-lot": ["EUR"] })!;
    expect(r.deadline_at).toBe(tedDeadline(["2027-01-15+02:00"]));
    expect(r.title).toBe("Ελλάδα – Υπηρεσίες"); expect(r.value_eur).toBe(150);
    expect(mapTed({ "publication-number": "2", "notice-title": { eng: "x" }, "estimated-value-lot": ["5"], "estimated-value-cur-lot": ["USD"] })!.value_eur).toBeNull();
  });
  it("World Bank: skips unpublished notices and reads dates", () => {
    expect(wbDate("2-Dec-2026")).toBe("2026-12-02");
    expect(mapWorldBank({ id: "OP1", bid_description: "x", notice_status: "Draft", submission_deadline_date: "2027-01-01T00:00:00Z" })).toBeNull();
    expect(mapWorldBank({ id: "OP1", bid_description: "Consultant", notice_status: "Published", submission_deadline_date: "2027-01-01T00:00:00Z", submission_deadline_time: "12:00" })!.deadline_at).toBe("2027-01-01T12:00:00.000Z");
  });
});
