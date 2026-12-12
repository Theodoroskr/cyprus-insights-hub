// Creates an embedded checkout for an article package or a banner month.
// Banner inventory is held server-side before the session exists.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import Stripe from "https://esm.sh/stripe@22.0.2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const Body = z.object({
  environment: z.enum(["sandbox", "live"]),
  returnUrl: z.string().url().max(500),
  kind: z.enum(["credits", "banner"]),
  priceId: z.string().regex(/^[a-z0-9_]+$/).optional(),
  placementId: z.string().regex(/^[a-z_]+$/).optional(),
  editions: z.array(z.enum(["cy", "gr", "intl"])).optional(),
  slots: z.record(z.string().regex(/^[a-z0-9-]+$/)).optional(),
  month: z.string().regex(/^\d{4}-\d{2}-01$/).optional(),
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
  if (!parsed.success) return json({ error: "Invalid request" }, 400);
  const b = parsed.data;
  const env = b.environment as StripeEnv;

  let priceId: string; let description: string; let amount: number;
  if (b.kind === "credits") {
    const { data: pk } = await admin.from("mp_article_packages").select("*").eq("price_id", b.priceId ?? "").eq("active", true).maybeSingle();
    if (!pk) return json({ error: "Unknown package" }, 400);
    priceId = pk.price_id; amount = pk.price_cents; description = `Sponsored articles: ${pk.name}`;
  } else {
    const { data: pl } = await admin.from("mp_banner_placements").select("*").eq("id", b.placementId ?? "").eq("active", true).maybeSingle();
    if (!pl || !b.editions?.length || !b.month) return json({ error: "Choose a placement, edition and month" }, 400);
    const editions = [...new Set(b.editions)];
    if (editions.length !== 1 && editions.length !== 3) return json({ error: "Choose one edition or all three" }, 400);
    const all = editions.length === 3;
    priceId = all ? pl.price_id_all : pl.price_id_one;
    amount = all ? pl.price_all_cents : pl.price_one_cents;
    description = `${pl.name} · ${all ? "all editions" : editions[0]} · ${b.month.slice(0, 7)}`;
    b.editions = editions;
  }

  const { data: order, error: oe } = await admin.from("mp_orders").insert({
    user_id: user.id, kind: b.kind, price_id: priceId, description, amount_cents: amount, environment: env,
  }).select("id").single();
  if (oe || !order) return json({ error: "Could not create order" }, 500);

  if (b.kind === "banner") {
    const { error: he } = await admin.rpc("mp_hold_banner", {
      p_user: user.id, p_order: order.id, p_placement: b.placementId!, p_editions: b.editions!, p_slots: b.slots ?? {}, p_month: b.month!,
    });
    if (he) {
      await admin.from("mp_orders").update({ status: "failed" }).eq("id", order.id);
      return json({ error: he.message }, 409);
    }
  }

  try {
    const stripe = createStripeClient(env);
    const prices = await stripe.prices.list({ lookup_keys: [priceId] });
    if (!prices.data.length) throw new Error("Price not found");
    const price = prices.data[0];
    const productId = typeof price.product === "string" ? price.product : price.product.id;
    const product = await stripe.products.retrieve(productId);
    const customerId = await resolveOrCreateCustomer(stripe, { email: user.email ?? undefined, userId: user.id });
    const session = await stripe.checkout.sessions.create({
      line_items: [{ price: price.id, quantity: 1 }],
      mode: "payment",
      ui_mode: "embedded_page",
      return_url: b.returnUrl,
      customer: customerId,
      // Short session so an unpaid banner hold is released quickly.
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      payment_intent_data: { description: `${product.name} — ${description}` },
      metadata: { userId: user.id, order_id: order.id, managed_payments: "true" },
      managed_payments: { enabled: true },
    } as Stripe.Checkout.SessionCreateParams);
    await admin.from("mp_orders").update({ stripe_session_id: session.id }).eq("id", order.id);
    return json({ clientSecret: session.client_secret, orderId: order.id });
  } catch (e) {
    console.error("checkout error", e);
    await admin.rpc("mp_expire_order", { p_order: order.id });
    return json({ error: "Checkout could not start. Please try again." }, 500);
  }
});
