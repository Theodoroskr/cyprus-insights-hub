import { describe, it, expect } from "vitest";
import { pickCallouts, CALLOUT_PROGRAMMES } from "@/lib/storyCallouts";
import { ACADEMY_SEED } from "@/lib/academySeed";

describe("story callouts", () => {
  it("AML story → AML course", () => {
    expect(pickCallouts({ title: "CySEC fines firm over anti-money laundering failures" }).programme?.slug).toBe("aml-compliance-basics");
  });
  it("loan story → Funding Readiness tool and credit course", () => {
    const r = pickCallouts({ title: "Banks ease lending to small businesses as loans rise" });
    expect(r.tool).toBe("funding-readiness");
    expect(r.programme?.slug).toBe("credit-and-responsible-borrowing");
  });
  it("late payments → Late Payment Impact", () => {
    expect(pickCallouts({ title: "SMEs hit by late payments from the state" }).tool).toBe("late-payment-impact");
  });
  it("phishing → Digital Financial Literacy", () => {
    expect(pickCallouts({ title: "Police warn of new phishing scam" }).programme?.slug).toBe("digital-financial-literacy");
  });
  it("unrelated story → nothing", () => {
    const r = pickCallouts({ title: "Limassol marina hosts summer concert" });
    expect(r.tool).toBe("cash-flow-runway");
    expect(r.programme?.slug).toBe("aml-compliance-basics");
  });
  it("Greek keywords match", () => {
    expect(pickCallouts({ title: "Νέο σχέδιο επιχορηγήσεων για ΜμΕ" }).tool).toBe("funding-readiness");
  });
  it("lesson counts and minutes match the Academy", () => {
    for (const p of Object.values(CALLOUT_PROGRAMMES)) {
      const seed = ACADEMY_SEED.find((s) => s.slug === p.slug)!;
      expect(seed.lessons.length).toBe(p.lessons);
      expect(seed.lessons.reduce((a, l) => a + l.minutes, 0)).toBe(p.minutes);
    }
  });
});
