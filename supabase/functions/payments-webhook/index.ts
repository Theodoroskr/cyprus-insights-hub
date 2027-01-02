// Verified payment events. Fulfilment is idempotent per order; a grouped cart
// fulfils each item order once, and a repeated event never duplicates anything.
import { createClient } from "npm:@supabase/supabase-js@2";
import { createStripeClient, type StripeEnv, verifyWebhook } from "../_shared/stripe.ts";
import { chargeIdOf, disputeHoldsMoney, REVERSAL_EVENTS } from "./reversal.ts";

let _sb: ReturnType<typeof createClient> | null = null;
const sb = () => (_sb ??= createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!));

async function ordersFor(session: any, env: StripeEnv): Promise<string[]> {
  const group = session?.metadata?.checkout_group_id;
  const single = session?.metadata?.order_id;
  const uuid = /^[0-9a-f-]{36}$/;
  let query = sb().from("mp_orders").select("id, environment, stripe_session_id");
  if (group && uuid.test(group)) query = query.eq("checkout_group_id", group);
  else if (single && uuid.test(single)) query = query.eq("id", single);
  else return [];
  const { data, error } = await query;
  if (error) throw error; // a failed read must be retried, not treated as "no orders"
  if (!data?.length) return [];
  if (data.some((o) => o.environment !== env || (o.stripe_session_id && o.stripe_session_id !== session.id))) return [];
  return data.map((o) => o.id);
}

// Refunds and disputes: read the payment's current state from Stripe and match
// the credits to it, so repeated or out-of-order events end in the same place.
async function syncReversal(chargeId: string, env: StripeEnv) {
  const stripe = createStripeClient(env);
  const charge = await stripe.charges.retrieve(chargeId);
  const intent = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!intent || !charge.paid) return;
  const { data: [session] } = await stripe.checkout.sessions.list({ payment_intent: intent, limit: 1 });
  const ids = session ? await ordersFor(session, env) : [];
  if (!ids.length) return;
  const disputes = await stripe.disputes.list({ charge: chargeId, limit: 100 });
  // The refund can arrive before the payment event; record the purchase first.
  for (const id of ids) {
    const { error } = await sb().rpc("mp_fulfill_order", { p_order: id });
    if (error) throw error;
  }
  const totals = {
    p_orders: ids,
    p_charged: charge.amount_captured || charge.amount,
    p_refunded: charge.amount_refunded,
    p_disputed: disputes.data.some((d) => disputeHoldsMoney(d.status)),
  };
  for (const fn of ["mp_sync_credit_reversal", "job_sync_credit_reversal"]) {
    const { error } = await sb().rpc(fn, totals);
    if (error) throw error;
  }
}

async function handle(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);
  const s = event.data.object;
  if (REVERSAL_EVENTS.includes(event.type)) {
    const chargeId = chargeIdOf(event.type, s);
    if (chargeId) await syncReversal(chargeId, env);
    return;
  }
  switch (event.type) {
    case "checkout.session.completed": {
      const ids = await ordersFor(s, env);
      if (s.payment_status !== "unpaid") {
        for (const id of ids) {
          const { error } = await sb().rpc("mp_fulfill_order", { p_order: id });
          if (error) throw error;
        }
      }
      break;
    }
    case "checkout.session.async_payment_succeeded": {
      const ids = await ordersFor(s, env);
      for (const id of ids) {
        const { error } = await sb().rpc("mp_fulfill_order", { p_order: id });
        if (error) throw error;
      }
      break;
    }
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed": {
      const ids = await ordersFor(s, env);
      for (const id of ids) await sb().rpc("mp_expire_order", { p_order: id });
      break;
    }
    default:
      console.log("Unhandled event:", event.type);
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const rawEnv = new URL(req.url).searchParams.get("env");
  if (rawEnv !== "sandbox" && rawEnv !== "live") {
    return new Response(JSON.stringify({ received: true, ignored: "invalid env" }), { status: 200, headers: { "Content-Type": "application/json" } });
  }
  try {
    await handle(req, rawEnv);
    return new Response(JSON.stringify({ received: true }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (e) {
    console.error("Webhook error:", e);
    return new Response("Webhook error", { status: 400 });
  }
});
