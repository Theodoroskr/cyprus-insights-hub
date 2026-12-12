import { describe, expect, it } from "vitest";
import { addCartItem, cartTotal, makeCartItem, parseCart, type CheckoutRequest } from "@/lib/marketplaceCart";

const credits: CheckoutRequest = { kind: "credits", priceId: "sponsored_article_1_once", title: "Sponsored articles: 1 article" };
const banner: CheckoutRequest = {
  kind: "banner", placementId: "homepage", editions: ["cy", "gr", "intl"],
  slots: { cy: "homepage-top", gr: "greece-top", intl: "intl-top" }, month: "2027-02-01", title: "Homepage Leaderboard · February 2027",
};

describe("Marketplace cart", () => {
  it("totals mixed article and banner purchases in cents", () => {
    const items = [makeCartItem(credits, 14900), makeCartItem(banner, 108000)];
    expect(cartTotal(items)).toBe(122900);
  });

  it("allows two credit packages but not the same banner month twice", () => {
    const first = addCartItem([], makeCartItem(credits, 14900));
    const second = addCartItem(first.items, makeCartItem(credits, 14900));
    expect(second.items).toHaveLength(2);
    const withBanner = addCartItem(second.items, makeCartItem(banner, 108000));
    const duplicate = addCartItem(withBanner.items, makeCartItem(banner, 108000));
    expect(duplicate.added).toBe(false);
    expect(duplicate.items).toHaveLength(3);
  });

  it("restores valid items after registration and discards damaged storage", () => {
    const items = [makeCartItem(credits, 14900), makeCartItem(banner, 108000)];
    expect(parseCart(JSON.stringify(items))).toEqual(items);
    expect(parseCart("not-json")).toEqual([]);
    expect(parseCart(JSON.stringify([{ id: "bad", amountCents: -1, request: credits }]))).toEqual([]);
  });
});
