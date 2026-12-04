import { describe, expect, it } from "vitest";
import { cashRunway, fundingReadiness, latePaymentImpact } from "@/lib/smeTools";
import { isCompanyEmail } from "@/lib/companyEmail";

describe("SME tools", () => {
  it("runway = cash / (costs - receipts)", () => {
    expect(cashRunway(60000, 25000, 15000).months).toBe(6);
    expect(cashRunway(1000, 10, 20).months).toBe(Infinity);
  });
  it("late payment cost uses days beyond agreed terms", () => {
    const r = latePaymentImpact(365000, 30, 60, 10);
    expect(r.extraDays).toBe(30);
    expect(r.tiedUp).toBe(30000);
    expect(r.annualCost).toBe(3000);
  });
  it("funding readiness bands", () => {
    expect(fundingReadiness(Array(10).fill(true)).band).toBe("ready");
    expect(fundingReadiness([true, true, true, true, true]).band).toBe("nearly");
    expect(fundingReadiness([true]).score).toBe(10);
  });
});

describe("company email", () => {
  it("rejects personal and throwaway domains", () => {
    expect(isCompanyEmail("anna@gmail.com")).toBe(true);
    expect(isCompanyEmail("nikos@cytanet.com.cy")).toBe(true);
    expect(isCompanyEmail("x@mailinator.com")).toBe(false);
    expect(isCompanyEmail("anna@acme-shipping.co.uk")).toBe(true);
    expect(isCompanyEmail("not-an-email")).toBe(false);
  });
});
