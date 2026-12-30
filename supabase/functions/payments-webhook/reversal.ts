// Pure rules for payments whose money went back to the buyer.
export const REVERSAL_EVENTS = [
  "charge.refunded",
  "refund.failed",
  "charge.dispute.created",
  "charge.dispute.funds_withdrawn",
  "charge.dispute.funds_reinstated",
  "charge.dispute.closed",
];

const idOf = (v: unknown): string | null =>
  typeof v === "string" ? v : (v as { id?: string } | null)?.id ?? null;

/** The charge a refund or dispute event is about. */
export function chargeIdOf(type: string, object: any): string | null {
  return type === "charge.refunded" ? idOf(object) : idOf(object?.charge);
}

/** True while the bank holds, or has kept, the disputed money. */
export const disputeHoldsMoney = (status: string) =>
  ["needs_response", "under_review", "lost"].includes(status);
