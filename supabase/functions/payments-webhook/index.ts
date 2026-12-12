// Verified payment events. Fulfilment is idempotent (mp_fulfill_order), so
// a repeated event never adds credits or bookings twice.
import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, verifyWebhook } from "../_shared/stripe.ts";

let _sb: ReturnType<typeof createClient> | null = null;
const sb = () => (_sb ??= createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!));

async function orderFor(session: any, env: StripeEnv) {
  const id = session?.metadata?.order_id;
  if (!id || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data } = await sb().from("mp_orders").select("id, environment, stripe_session_id").eq("id", id).maybeSingle();
  if (!data || data.environment !== env) return null;
  if (data.stripe_session_id && data.stripe_session_id !== session.id) return null;
  return data.id as string;
}

async function handle(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);
  const s = event.data.object;
  switch (event.type) {
    case "checkout.session.completed": {
      const id = await orderFor(s, env);
      if (id && s.payment_status !== "unpaid") {
        const { error } = await sb().rpc("mp_fulfill_order", { p_order: id });
        if (error) throw error;
      }
      break;
    }
    case "checkout.session.async_payment_succeeded": {
      const id = await orderFor(s, env);
      if (id) { const { error } = await sb().rpc("mp_fulfill_order", { p_order: id }); if (error) throw error; }
      break;
    }
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed": {
      const id = await orderFor(s, env);
      if (id) await sb().rpc("mp_expire_order", { p_order: id });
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
