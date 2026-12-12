import { describe, expect, it } from "vitest";
import { MP_TEXT, mpJsonLd } from "@/lib/marketplaceSeo";

describe("marketplace SEO", () => {
  it("has the same FAQ count in both languages", () => {
    expect(MP_TEXT.el.faq.length).toBe(MP_TEXT.en.faq.length);
  });
  it("prices offers in euros from the packages", () => {
    const ld = mpJsonLd("en", "https://x", [{ name: "1 article", price_cents: 14900, credits: 1 }]);
    expect(ld["@graph"][1].itemListElement[0].price).toBe("149.00");
  });
});
