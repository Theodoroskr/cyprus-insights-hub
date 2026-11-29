/** Pure business calculators for the SME tools. Inputs are never stored. */
export const CURRENCIES = ["EUR", "GBP", "USD"] as const;
export type Currency = (typeof CURRENCIES)[number];
export const money = (v: number, c: Currency) =>
  Number.isFinite(v) ? new Intl.NumberFormat("en-GB", { style: "currency", currency: c, maximumFractionDigits: 0 }).format(v) : "—";

/** Months the cash lasts at a net monthly burn; Infinity when the business is cash-positive. */
export function cashRunway(cash: number, monthlyCosts: number, monthlyReceipts: number) {
  const burn = monthlyCosts - monthlyReceipts;
  if (burn <= 0) return { burn, months: Infinity };
  return { burn, months: Math.max(0, cash) / burn };
}

/** Cost of customers paying late: cash tied up and the financing cost of carrying it. */
export function latePaymentImpact(annualCreditSales: number, agreedDays: number, actualDays: number, financeRatePct: number) {
  const extraDays = Math.max(0, actualDays - agreedDays);
  const tiedUp = (annualCreditSales / 365) * extraDays;
  return { extraDays, tiedUp, annualCost: tiedUp * (financeRatePct / 100) };
}

export const FUNDING_CHECKS = [
  "Up-to-date management accounts (no older than 3 months)",
  "Last two years of filed financial statements",
  "A 12-month cash-flow forecast",
  "A written business plan with use of funds",
  "Tax and social insurance payments up to date",
  "Company registration and ownership documents ready",
  "Debt repayments currently affordable from operating cash",
  "Security or guarantees identified if a lender asks",
  "Clear explanation of how the funding will be repaid or create value",
  "Named person responsible for the application and reporting",
] as const;

/** Score out of 100 from the ticked checks, with a readiness band. */
export function fundingReadiness(ticked: boolean[]) {
  const n = FUNDING_CHECKS.length;
  const done = ticked.slice(0, n).filter(Boolean).length;
  const score = Math.round((done / n) * 100);
  const band = score >= 80 ? "ready" : score >= 50 ? "nearly" : "not-yet";
  return { score, done, band } as const;
}
