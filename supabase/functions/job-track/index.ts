import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { clientAddress, visitorHash } from "../_shared/visitor.ts";

const Body = z.object({
  edition: z.enum(["cy", "gr"]), slug: z.string().min(3).max(120), kind: z.enum(["view", "apply_click"]),
  visitor: z.string().regex(/^[a-zA-Z0-9_-]{8,128}$/).optional(),
}).strict();
const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const sb = createClient(Deno.env.get("SUPABASE_URL")!, key, { auth: { persistSession: false } });
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });

// Public: anonymous counts on live vacancies. Returns only the employer's own application address, and only while the vacancy is live and visible to this reader.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 400);
  const { edition, slug, kind, visitor } = parsed.data;
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const uid = token.split(".").length === 3 ? (await sb.auth.getUser(token)).data.user?.id ?? null : null;
  const ip = clientAddress(req.headers);
  const viewer = visitor && ip ? await visitorHash(key, ip, req.headers.get("user-agent") ?? "", visitor, new Date().toISOString().slice(0, 10)) : "";
  const { data: url, error } = await sb.rpc("job_track", { _edition: edition, _slug: slug, _kind: kind, _viewer: viewer, _uid: uid });
  if (error) { console.error("job_track", error.message); return json({ error: "Try again" }, 503); }
  if (!url) return json({ error: "This vacancy is no longer live" }, 410);
  return json(kind === "apply_click" ? { url } : { ok: true });
});
