// Buyer-facing cart state. Prices here are for display only; checkout re-reads
// every amount and every banner rule from the database.
export type CheckoutRequest =
  | { kind: "credits"; priceId: string; title: string }
  | { kind: "banner"; placementId: string; editions: string[]; slots: Record<string, string>; month: string; title: string }
  | { kind: "jobs"; employerId: string; edition: "cy" | "gr"; product: "standard" | "featured" | "pack5"; title: string };

export interface CartItem {
  id: string;
  request: CheckoutRequest;
  amountCents: number;
}

export const CART_STORAGE_KEY = "bhub-marketplace-cart-v1";

export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.amountCents, 0);
}

function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `cart-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function makeCartItem(request: CheckoutRequest, amountCents: number): CartItem {
  return { id: newId(), request, amountCents };
}

/** Prevents accidentally booking the identical banner month twice in one cart. */
export function addCartItem(items: CartItem[], item: CartItem): { items: CartItem[]; added: boolean } {
  if (item.request.kind === "banner") {
    const r = item.request;
    const duplicate = items.some((existing) => {
      if (existing.request.kind !== "banner") return false;
      const x = existing.request;
      return x.placementId === r.placementId && x.month === r.month &&
        JSON.stringify([...x.editions].sort()) === JSON.stringify([...r.editions].sort()) &&
        JSON.stringify(x.slots) === JSON.stringify(r.slots);
    });
    if (duplicate) return { items, added: false };
  }
  return { items: [...items, item], added: true };
}

/** Only well-formed cart entries survive a reload or a manually edited storage value. */
export function parseCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter((x): x is CartItem => {
      if (!x || typeof x.id !== "string" || !Number.isInteger(x.amountCents) || x.amountCents < 0 || !x.request) return false;
      const r = x.request;
      if (r.kind === "credits") return typeof r.priceId === "string" && typeof r.title === "string";
      if (r.kind === "jobs") return typeof r.employerId === "string" && ["cy", "gr"].includes(r.edition) && ["standard", "featured", "pack5"].includes(r.product) && typeof r.title === "string";
      if (r.kind !== "banner") return false;
      return typeof r.placementId === "string" && typeof r.month === "string" && /^\d{4}-\d{2}-01$/.test(r.month) &&
        Array.isArray(r.editions) && r.editions.length > 0 && r.editions.every((e: unknown) => ["cy", "gr", "intl"].includes(String(e))) &&
        r.slots && typeof r.slots === "object" && typeof r.title === "string";
    });
  } catch {
    return [];
  }
}
