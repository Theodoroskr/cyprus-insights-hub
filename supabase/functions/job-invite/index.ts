// Emails one invited person that they can post vacancies for an employer.
// Editors only; the recipient is read from the employer's own access list, never from the caller.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { requireTrustedCaller, deniedResponse } from "../_shared/requireTrustedCaller.ts";
import { sendTemplateEmail } from "../_shared/transactional-email-templates/send-email.ts";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const Body = z.object({ employerId: z.string().uuid(), email: z.string().email().max(254) });
const COUNTRY: Record<string, string> = { cy: "Cyprus", gr: "Greece" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const caller = await requireTrustedCaller(req, sb);
  if (!caller.ok) return deniedResponse(caller, corsHeaders);
  if (caller.via !== "admin") return json({ error: "Editors only" }, 403);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const email = parsed.data.email.trim().toLowerCase();

  const { data: member } = await sb.from("job_employer_users").select("email, created_at, job_employers(id, name, is_test)").eq("employer_id", parsed.data.employerId).eq("email", email).maybeSingle();
  const employer = (member as any)?.job_employers;
  if (!member || !employer) return json({ error: "This person has no access to this employer" }, 404);
  if (employer.is_test) return json({ ok: true, sent: false, reason: "test employer" });

  const [{ data: credits }, { data: jobs }] = await Promise.all([
    sb.from("job_credits").select("id, edition, quantity, expires_at").eq("employer_id", employer.id),
    sb.from("job_postings").select("credit_id").eq("employer_id", employer.id).not("credit_id", "is", null),
  ]);
  const left = new Map<string, number>();
  for (const c of credits ?? []) {
    if (c.expires_at && new Date(c.expires_at) <= new Date()) continue;
    const n = Math.max(0, c.quantity - (jobs ?? []).filter((j) => j.credit_id === c.id).length);
    if (n) left.set(c.edition, (left.get(c.edition) ?? 0) + n);
  }
  try {
    const r = await sendTemplateEmail("job-employer-invite", email, {
      idempotencyKey: `job-employer-invite-${employer.id}-${new Date(member.created_at).getTime()}`,
      templateData: { employer: employer.name, email, credits: [...left].map(([e, count]) => ({ country: COUNTRY[e] ?? e, count })) },
    });
    return json({ ok: true, sent: r.sent, reason: r.sent ? null : r.reason });
  } catch (e) {
    console.error("job invite", employer.id, (e as Error).message);
    return json({ error: "The email could not be sent. Try again later." }, 502);
  }
});
