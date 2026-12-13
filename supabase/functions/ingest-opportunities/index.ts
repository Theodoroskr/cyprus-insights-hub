import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { requireTrustedCaller, deniedResponse } from "../_shared/requireTrustedCaller.ts";
import { mapTed, mapWorldBank, type NoticeRow } from "../_shared/opportunityNotices.ts";

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const UA = { "User-Agent": "BusinessHub/1.0 (+https://bhubnetwork.com)", Accept: "application/json" };
const TED_FIELDS = ["publication-number", "notice-title", "buyer-name", "deadline-receipt-tender-date-lot", "publication-date", "estimated-value-lot", "estimated-value-cur-lot", "classification-cpv", "notice-type"];

async function ted(): Promise<NoticeRow[]> {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const out: NoticeRow[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch("https://api.ted.europa.eu/v3/notices/search", { method: "POST", headers: { ...UA, "Content-Type": "application/json" }, signal: AbortSignal.timeout(40000),
      body: JSON.stringify({ query: `buyer-country=GRC AND notice-type IN (cn-standard cn-social pin-cfc-standard) AND deadline-receipt-tender-date-lot>=${today}`, fields: TED_FIELDS, limit: 100, page }) });
    if (!r.ok) throw new Error(`TED HTTP ${r.status}`);
    const b = await r.json(); const rows = (b.notices ?? []).map(mapTed).filter(Boolean) as NoticeRow[];
    out.push(...rows);
    if ((b.notices ?? []).length < 100) break;
  }
  return out;
}

async function worldBank(): Promise<NoticeRow[]> {
  const r = await fetch("https://search.worldbank.org/api/v2/procnotices?format=json&rows=500&srt=submission_date&order=desc&notice_lang_name=English", { headers: UA, signal: AbortSignal.timeout(40000) });
  if (!r.ok) throw new Error(`World Bank HTTP ${r.status}`);
  const b = await r.json(); const now = Date.now();
  return ((b.procnotices ?? []).map(mapWorldBank).filter(Boolean) as NoticeRow[]).filter((n) => n.deadline_at && Date.parse(n.deadline_at) > now);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (authenticateCronRequest(req) !== null) {
    const caller = await requireTrustedCaller(req, sb);
    if (!caller.ok) return deniedResponse(caller, corsHeaders);
  }
  const result: Record<string, unknown> = {};
  for (const [slug, run] of [["ted-greece", ted], ["worldbank-procurement", worldBank]] as const) {
    const now = new Date().toISOString();
    try {
      const rows = await run();
      for (let i = 0; i < rows.length; i += 200) {
        const { error } = await sb.from("opportunity_notices").upsert(rows.slice(i, i + 200), { onConflict: "source,reference" });
        if (error) throw new Error(error.message);
      }
      await sb.from("open_data_sources").update({ status: "ok", last_error: null, last_checked_at: now, last_success_at: now, records_imported: rows.length }).eq("slug", slug);
      result[slug] = rows.length;
    } catch (e) {
      // Stored notices are kept; the error shows on the source's row.
      await sb.from("open_data_sources").update({ status: "error", last_error: (e as Error).message, last_checked_at: now }).eq("slug", slug);
      result[slug] = { error: (e as Error).message };
    }
  }
  return json(result);
});
