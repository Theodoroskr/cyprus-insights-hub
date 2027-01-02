import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { getUserFromRequest } from "../_shared/requireTrustedCaller.ts";
import { sendTemplateEmail } from "../_shared/transactional-email-templates/send-email.ts";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
interface Notice { id: string; kind: string; note: string | null; title: string; edition: "cy" | "gr"; language: "en" | "el"; slug: string; is_test: boolean; expires_at: string | null; recipients: string[] }

// Sends only what the database queued, only to the employer's own confirmed accounts. The caller chooses neither text nor recipient.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const scheduled = authenticateCronRequest(req) === null;
  if (!scheduled && !(await getUserFromRequest(req, sb))) return json({ error: "Unauthorized" }, 401);
  let expired = 0;
  if (scheduled) { const { data, error } = await sb.rpc("job_daily"); if (error) console.error("job_daily", error.message); expired = data ?? 0; }
  const { data, error } = await sb.rpc("job_claim_notices", { _limit: scheduled ? 100 : 20 });
  if (error) { console.error("job_claim_notices", error.message); return json({ error: "Try again" }, 503); }
  let sent = 0;
  for (const n of (data ?? []) as Notice[]) {
    let status = "skipped", problem: string | null = n.is_test ? "test vacancy" : n.recipients.length ? null : "no recipient";
    if (!problem) for (const to of n.recipients) {
      try {
        const r = await sendTemplateEmail("job-status", to, { idempotencyKey: `job-status-${n.id}-${to}`, templateData: { kind: n.kind, title: n.title, note: n.note, language: n.language, edition: n.edition, slug: n.slug, endsOn: n.expires_at } });
        if (r.sent) { status = "sent"; sent++; } else problem = r.reason;
      } catch (e) { console.error("job email", n.id, (e as Error).message); if (status !== "sent") status = "failed"; problem = (e as Error).message.slice(0, 300); }
    }
    await sb.from("job_notices").update({ status, error: problem, sent_at: status === "sent" ? new Date().toISOString() : null }).eq("id", n.id);
  }
  return json({ ok: true, expired, sent });
});
