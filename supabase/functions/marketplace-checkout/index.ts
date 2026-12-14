// Creates one embedded checkout for a Marketplace cart. Each cart item keeps
// its own order so credit validity, banner holds and artwork stay independent.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import Stripe from "https://esm.sh/stripe@22.0.2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const CreditItem = z.object({
  kind: z.literal("credits"),
  priceId: z.string().regex(/^[a-z0-9_]+$/),
});
const BannerItem = z.object({
  kind: z.literal("banner"),
  placementId: z.string().regex(/^[a-z_]+$/),
  editions: z.array(z.enum(["cy", "gr", "intl"])).min(1).max(3),
  slots: z.record(z.string().regex(/^[a-z0-9-]+$/)),
  month: z.string().regex(/^\d{4}-\d{2}-01$/),
});
const Item = z.discriminatedUnion("kind", [CreditItem, BannerItem]);
type Item = z.infer<typeof Item>;
const Body = z.object({
  environment: z.enum(["sandbox", "live"]),
  returnUrl: z.string().url().max(500).refine((u) => {
    try {
      const { protocol, hostname } = new URL(u);
      return protocol === "https:" && (["bhubnetwork.com", "www.bhubnetwork.com", "businesshub.cy", "www.businesshub.cy", "cyprus-biz-connect.lovable.app"].includes(hostname) || /^[a-z0-9-]+\.lovable(project)?\.(app|com)$/.test(hostname));
    } catch { return false; }
  }, "returnUrl must point to this site"),
  items: z.array(Item).min(1).max(12),
});

async function resolveOrCreateCustomer(stripe: Stripe, options: { email?: string; userId?: string }): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) throw new Error("Invalid userId");
  if (options.userId) {
    const found = await stripe.customers.search({ query: `metadata['userId']:'${options.userId}'`, limit: 1 });
    if (found.data.length) return found.data[0].id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    if (existing.data.length) {
      const customer = existing.data[0];
      if (options.userId && customer.metadata?.userId !== options.userId) {
        await stripe.customers.update(customer.id, { metadata: { ...customer.metadata, userId: options.userId } });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const token = req.headers.get("Authorization")?.replace("Bearer ", "");
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return json({ error: "Please sign in first" }, 401);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid cart" }, 400);
  const b = parsed.data;
  const env = b.environment as StripeEnv;
  const groupId = crypto.randomUUID();
  const orderIds: string[] = [];

  const expireOrders = async () => {
    for (const id of orderIds) await admin.rpc("mp_expire_order", { p_order: id });
  };
  const abort = async (message: string, status: number) => {
    await expireOrders();
    return json({ error: message }, status);
  };

  try {
    const prepared: { item: Item; kind: "credits" | "banner"; priceId: string; description: string; amount: number }[] = [];
    for (const item of b.items) {
      if (item.kind === "credits") {
        const { data: pk } = await admin.from("mp_article_packages").select("*").eq("price_id", item.priceId).eq("active", true).maybeSingle();
        if (!pk) return json({ error: "Unknown package" }, 400);
        prepared.push({ item, kind: "credits", priceId: pk.price_id, description: `Sponsored articles: ${pk.name}`, amount: pk.price_cents });
      } else {
        const { data: pl } = await admin.from("mp_banner_placements").select("*").eq("id", item.placementId).eq("active", true).maybeSingle();
        if (!pl) return json({ error: "Unknown placement" }, 400);
        const editions = [...new Set(item.editions)];
        if (editions.length !== 1 && editions.length !== 3) return json({ error: "Choose one edition or all three" }, 400);
        const all = editions.length === 3;
        prepared.push({
          item: { ...item, editions }, kind: "banner", priceId: all ? pl.price_id_all : pl.price_id_one,
          description: `${pl.name} · ${all ? "all editions" : editions[0]} · ${item.month.slice(0, 7)}`,
          amount: all ? pl.price_all_cents : pl.price_one_cents,
        });
      }
    }

    const stripe = createStripeClient(env);
    const prices = await stripe.prices.list({ lookup_keys: prepared.map((p) => p.priceId), limit: 100 });
    const customerId = await resolveOrCreateCustomer(stripe, { email: user.email ?? undefined, userId: user.id });
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    const productNames: string[] = [];
    for (const p of prepared) {
      const price = prices.data.find((x) => x.lookup_key === p.priceId);
      if (!price) return json({ error: "Price not found" }, 400);
      const productId = typeof price.product === "string" ? price.product : price.product.id;
      const product = await stripe.products.retrieve(productId);
      productNames.push(product.name);
      lineItems.push({ price: price.id, quantity: 1 });
    }

    for (const p of prepared) {
      const { data: order, error: oe } = await admin.from("mp_orders").insert({
        user_id: user.id,
        kind: p.kind,
        price_id: p.priceId,
        description: p.description,
        amount_cents: p.amount,
        environment: env,
        checkout_group_id: groupId,
      }).select("id").single();
      if (oe || !order) return abort("Could not create order", 500);
      orderIds.push(order.id);

      if (p.item.kind === "banner") {
        const { error: he } = await admin.rpc("mp_hold_banner", {
          p_user: user.id,
          p_order: order.id,
          p_placement: p.item.placementId,
          p_editions: p.item.editions,
          p_slots: p.item.slots,
          p_month: p.item.month,
        });
        if (he) return abort(he.message, 409);
      }
    }

    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      mode: "payment",
      ui_mode: "embedded_page",
      return_url: b.returnUrl,
      customer: customerId,
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      payment_intent_data: {
        description: `${productNames.join(" + ")} — ${prepared.map((p) => p.description).join("; ")}`.slice(0, 500),
      },
      metadata: { userId: user.id, checkout_group_id: groupId, managed_payments: "true" },
      managed_payments: { enabled: true },
    } as Stripe.Checkout.SessionCreateParams);
    // The session id is unique per order row, so keep it on the group's first
    // order; the webhook validates that row and then fulfils the whole group.
    const { error: se } = await admin.from("mp_orders").update({ stripe_session_id: session.id }).eq("id", orderIds[0]);
    if (se) {
      console.error("session link update failed", se, { groupId, sessionId: session.id });
      return abort("Checkout could not start. Please try again.", 500);
    }
    return json({ clientSecret: session.client_secret, orderId: orderIds[0], checkoutGroupId: groupId });
  } catch (e) {
    console.error("checkout error", e);
    await expireOrders();
    return json({ error: "Checkout could not start. Please try again." }, 500);
  }
});
