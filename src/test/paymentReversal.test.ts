import { describe, expect, it } from "vitest";
import { chargeIdOf, disputeHoldsMoney } from "../../supabase/functions/payments-webhook/reversal";

describe("refund and dispute rules", () => {
  it("finds the charge for refunds and disputes", () => {
    expect(chargeIdOf("charge.refunded", { id: "ch_1" })).toBe("ch_1");
    expect(chargeIdOf("charge.dispute.created", { id: "dp_1", charge: "ch_2" })).toBe("ch_2");
    expect(chargeIdOf("refund.failed", { id: "re_1", charge: null })).toBeNull();
  });
  it("withholds credits only while the disputed money is gone", () => {
    expect(["needs_response", "under_review", "lost"].every(disputeHoldsMoney)).toBe(true);
    expect(["won", "warning_needs_response", "warning_closed"].some(disputeHoldsMoney)).toBe(false);
  });
});
