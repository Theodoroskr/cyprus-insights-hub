import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { clientAddress, visitorHash } from "../_shared/visitor.ts";

const bannerEventSchema = z.object({
  id: z.string().uuid(), kind: z.enum(["impression", "click"]),
  visitor: z.string().min(8).max(128).regex(/^[a-zA-Z0-9_-]+$/),
}).strict();

const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const sb = createClient(Deno.env.get("SUPABASE_URL")!, secret);
const reply = (status: number) => new Response(null, { status, headers: { ...corsHeaders, "Cache-Control": "no-store" } });

// Intentionally public: anonymous aggregate events only, no private data returned.
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply(405);
  try {
    const parsed = bannerEventSchema.safeParse(await req.json());
    if (!parsed.success) return new Response(JSON.stringify({ errors: parsed.error.flatten() }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const ip = clientAddress(req.headers);
    if (!ip) return reply(503); // Never merge missing identities into one shared visitor.
    const { id, kind, visitor } = parsed.data;
    const hash = await visitorHash(secret, ip, req.headers.get("user-agent") ?? "", visitor, new Date().toISOString().slice(0, 10));
    const { error } = await sb.rpc("track_banner_visitor", { _id: id, _kind: kind, _viewer: hash });
    if (error) { console.error("Banner count failed", error.code); return reply(503); }
    return reply(204);
  } catch { return reply(400); }
});