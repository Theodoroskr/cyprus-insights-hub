import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { requireTrustedCaller, deniedResponse } from "../_shared/requireTrustedCaller.ts";
import {
  ADDRESS_HEADER, COMPANY_HEADER, REGISTER_FILES, REGISTER_SOURCE_SLUG,
  addressRow, companyRow, headerMatches, parseCsvLine, registerFilesUnchanged, wholeLines, type RegisterCompany,
} from "../_shared/companyRegister.ts";

/**
 * Registrar of Companies register importer (data.gov.cy open data, CC BY 4.0).
 * Reads the two official CSV files a few megabytes at a time into private staging tables, then copies
 * them into the company directory in slices. Each call does one piece of work and starts the next call,
 * so a stopped run carries on from where it was. A failed run leaves the directory as it was.
 */
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const CHUNK = 5_000_000;
const APPLY_SLICE = 1000;
const MIN_SLICE = 100;
const APPLY_BUDGET_MS = 45_000;
const STALE_MS = 3 * 60_000;
const MAX_HOPS = 200;
const MIN_COMPANIES = 300_000; // the register lists ~500,000 companies; far fewer means a broken file

// deno-lint-ignore no-explicit-any
type Sb = any;
// deno-lint-ignore no-explicit-any
type Run = any;

async function fileInfo(url: string): Promise<{ modified: string; size: number }> {
  const r = await fetch(url, { method: "HEAD" });
  const size = Number(r.headers.get("content-length") ?? 0);
  const modified = r.headers.get("last-modified") ?? "";
  if (!r.ok || !size || !modified) throw new Error(`Official file not available (${r.status})`);
  return { modified, size };
}

async function readRange(url: string, offset: number, size: number, modified: string) {
  const end = Math.min(offset + CHUNK, size) - 1;
  const r = await fetch(url, { headers: { Range: `bytes=${offset}-${end}` } });
  if (r.status !== 206) throw new Error(`Official file could not be read in parts (${r.status})`);
  if ((r.headers.get("last-modified") ?? "") !== modified) throw new Error("Official file changed during the import; run stopped, directory unchanged by this step");
  const bytes = new Uint8Array(await r.arrayBuffer());
  return wholeLines(bytes, end + 1 >= size);
}

async function upsert(sb: Sb, table: string, key: string, rows: Record<string, unknown>[], size: number) {
  const unique = [...new Map(rows.map((r) => [r[key] as string, r])).values()];
  for (let i = 0; i < unique.length; i += size) {
    const { error } = await sb.from(table).upsert(unique.slice(i, i + size), { onConflict: key });
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  return unique.length;
}

async function step(sb: Sb, run: Run): Promise<Record<string, unknown>> {
  const patch: Record<string, unknown> = {};
  if (run.phase === "addresses" || run.phase === "companies") {
    const isAddr = run.phase === "addresses";
    const url = isAddr ? REGISTER_FILES.addresses : REGISTER_FILES.companies;
    const size = Number(isAddr ? run.addresses_size : run.companies_size);
    const offset = Number(run.byte_offset);
    const { lines, used } = await readRange(url, offset, size, isAddr ? run.addresses_modified : run.companies_modified);
    if (!used) throw new Error("Official file has a line longer than one read; run stopped");
    if (offset === 0) {
      const head = lines.shift() ?? "";
      if (!headerMatches(head, isAddr ? ADDRESS_HEADER : COMPANY_HEADER)) throw new Error(`Official ${run.phase} file has different columns; nothing imported`);
    }
    if (isAddr) {
      const rows = lines.map((l) => addressRow(parseCsvLine(l))).filter(Boolean).map((r) => ({ ...r, seen_run: run.id }));
      patch.staged_addresses = run.staged_addresses + await upsert(sb, "registrar_addresses", "address_seq_no", rows as Record<string, unknown>[], 5000);
    } else {
      const rows: (RegisterCompany & { seen_run: string })[] = [];
      let invalid = 0, unknown = 0;
      for (const l of lines) {
        const res = companyRow(parseCsvLine(l));
        if ("row" in res) rows.push({ ...res.row, seen_run: run.id });
        else if (res.skip === "invalid") invalid++;
        else if (res.skip === "unknown_status") unknown++;
      }
      patch.staged_companies = run.staged_companies + await upsert(sb, "registrar_companies", "registration_no", rows, 2500);
      patch.skipped_rows = run.skipped_rows + invalid;
      patch.unknown_statuses = run.unknown_statuses + unknown;
    }
    const next = offset + used;
    if (next >= size) {
      patch.byte_offset = 0;
      patch.phase = isAddr ? "companies" : "apply";
      if (!isAddr && Number(patch.staged_companies) < MIN_COMPANIES) throw new Error(`Only ${patch.staged_companies} companies read from the official file; directory left unchanged`);
    } else patch.byte_offset = next;
    return patch;
  }

  // apply: staged register → directory, in slices of registration numbers
  const started = Date.now();
  let cursor = Number(run.apply_cursor);
  let added = run.added, statusChanged = run.status_changed, cities = run.cities_filled, done = false;
  let slice = APPLY_SLICE;
  while (!done && Date.now() - started < APPLY_BUDGET_MS) {
    const { data, error } = await sb.rpc("apply_company_register", { _run: run.id, _after: cursor, _limit: slice });
    if (error) {
      // A slice that runs out of database time is rolled back whole, so it is safe to retry it smaller.
      if (/statement timeout/i.test(error.message) && slice > MIN_SLICE) { slice = Math.max(MIN_SLICE, Math.floor(slice / 2)); continue; }
      throw new Error(`apply: ${error.message}`);
    }
    done = data.done === true;
    cursor = Number(data.last);
    added += data.added; statusChanged += data.status_changed; cities += data.cities_filled;
    // Save after every slice so a stopped call never repeats or loses counts.
    await sb.from("registrar_import_runs").update({ apply_cursor: cursor, added, status_changed: statusChanged, cities_filled: cities, updated_at: new Date().toISOString() }).eq("id", run.id);
  }
  Object.assign(patch, { apply_cursor: cursor, added, status_changed: statusChanged, cities_filled: cities });
  if (done) Object.assign(patch, { status: "completed", phase: "done", finished_at: new Date().toISOString() });
  return patch;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (authenticateCronRequest(req) !== null) {
    const caller = await requireTrustedCaller(req, sb);
    if (!caller.ok) return deniedResponse(caller, corsHeaders);
  }
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* empty */ }
  const hop = Math.max(0, Number(body.hop ?? 0) || 0);
  const force = body.force === true;
  const stamp = new Date().toISOString();
  let run: Run = null;

  try {
    if (typeof body.run === "string" && /^[0-9a-f-]{36}$/i.test(body.run)) {
      const { data } = await sb.from("registrar_import_runs").select("*").eq("id", body.run).eq("status", "running").maybeSingle();
      if (!data) return json({ ok: true, skipped: "run finished or not found" });
      run = data;
    } else {
      const { data: open } = await sb.from("registrar_import_runs").select("*").eq("status", "running").order("started_at", { ascending: false }).limit(1);
      if (open?.[0]) {
        // One run at a time: a live run is left alone, a stopped one is picked up where it was.
        if (Date.now() - new Date(open[0].updated_at).getTime() < STALE_MS) return json({ ok: true, skipped: "import already running", run: open[0].id });
        run = open[0];
      } else {
        const [companies, addresses] = await Promise.all([fileInfo(REGISTER_FILES.companies), fileInfo(REGISTER_FILES.addresses)]);
        const { data: lastOk } = await sb.from("registrar_import_runs").select("companies_modified, addresses_modified").eq("status", "completed").order("started_at", { ascending: false }).limit(1);
        if (registerFilesUnchanged(lastOk?.[0], { companies_modified: companies.modified, addresses_modified: addresses.modified }, force)) {
          await sb.from("open_data_sources").update({ last_checked_at: stamp, status: "ok", last_error: null }).eq("slug", REGISTER_SOURCE_SLUG);
          return json({ ok: true, skipped: "official files unchanged" });
        }
        const { data: created, error } = await sb.from("registrar_import_runs").insert({
          companies_modified: companies.modified, companies_size: companies.size,
          addresses_modified: addresses.modified, addresses_size: addresses.size,
        }).select("*").single();
        // The database allows one live run: a second start that slipped in at the same moment stops here.
        if (error?.code === "23505") return json({ ok: true, skipped: "import already running" });
        if (error) throw new Error(error.message);
        run = created;
      }
    }

    const patch = await step(sb, run);
    const { error: saveErr } = await sb.from("registrar_import_runs").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", run.id);
    if (saveErr) throw new Error(saveErr.message);
    const finished = patch.status === "completed";

    if (finished) {
      const period = new Date(run.companies_modified);
      await sb.from("open_data_sources").update({
        status: "ok", last_error: null, last_checked_at: stamp, last_success_at: stamp,
        latest_period: Number.isNaN(period.getTime()) ? null : period.toISOString().slice(0, 10),
        records_imported: patch.added,
      }).eq("slug", REGISTER_SOURCE_SLUG);
    } else if (hop < MAX_HOPS) {
      const cont = fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/ingest-company-register`, {
        method: "POST",
        headers: { Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`, "Content-Type": "application/json" },
        body: JSON.stringify({ run: run.id, hop: hop + 1 }),
      }).catch(() => undefined);
      // deno-lint-ignore no-explicit-any
      (globalThis as any).EdgeRuntime?.waitUntil?.(cont);
    }
    return json({ ok: true, run: run.id, hop, finished, ...patch });
  } catch (e) {
    const msg = (e as Error).message.slice(0, 500);
    if (run) await sb.from("registrar_import_runs").update({ status: "failed", error: msg, finished_at: stamp, updated_at: stamp }).eq("id", run.id);
    await sb.from("open_data_sources").update({ status: "error", last_error: msg, last_checked_at: stamp }).eq("slug", REGISTER_SOURCE_SLUG);
    return json({ ok: false, error: msg }, 502);
  }
});
