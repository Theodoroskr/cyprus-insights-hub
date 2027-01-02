import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { JobEditor } from "@/components/jobs/JobEditor";
import { useJobEditions, useJobLists } from "@/hooks/useJobs";
import { flushJobEmails, giveEmployerAccess, sendJobInvite } from "@/lib/jobActions";
import { EDITION_NAME, HEADLINE, JOB_EDITIONS, JOB_FIELDS, STATUS, jobDate, jobApplicationEmail, jobError, jobProblems, jobsHref, jobState, localizeJob, nextStep, openCredits, PROBLEM, toForm, waitsForEditor, weeklyBrief, type JobEdition } from "@/lib/jobs";

type Row = Record<string, any>;
const sel = "h-9 border border-input bg-background px-2 text-sm";
const PRODUCT: Record<string, string> = { standard: "Standard listing, 30 days", featured: "Featured listing, 30 days", pack5: "Five standard listings" };

/** Editors' Jobs tab: review queue, pilot employers, launch switches, lists, prices, briefs and totals. */
export function JobsPanel() {
  const qc = useQueryClient();
  const [edit, setEdit] = useState<{ job: Row | null; employer: Row; edition: JobEdition } | null>(null);
  const { data, error } = useQuery({ queryKey: ["jobs-admin"], queryFn: async () => {
    const r = await Promise.all([
      supabase.from("job_postings").select("*, job_contacts(email)").order("submitted_at", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false }).limit(1000),
      supabase.from("job_employers").select("*, directory_companies(company_name,slug), job_employer_users(email,user_id)").order("name").limit(1000), supabase.from("job_credits").select("*"),
      supabase.from("job_products").select("*").order("edition").order("kind"), supabase.rpc("job_metrics"), supabase.rpc("job_totals", { _test: false }),
      supabase.from("job_article_blocks").select("article_id,edition,cna_articles(title)"), supabase.from("job_notices").select("job_id,kind,status,created_at").order("created_at", { ascending: false }).limit(300),
    ]);
    const bad = r.find((x) => x.error); if (bad?.error) throw bad.error;
    return { jobs: r[0].data as Row[], employers: r[1].data as Row[], credits: r[2].data as Row[], products: r[3].data as Row[], metrics: new Map((r[4].data ?? []).map((m) => [m.job_id, m])), totals: r[5].data ?? [], blocks: r[6].data as Row[], notices: r[7].data as Row[] };
  } });
  const refresh = () => ["jobs-admin", "job-editions", "job-lists", "jobs", "jobs-latest", "job-history"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const act = async (fn: () => PromiseLike<{ error: { message: string } | null }>, ok: string) => { const { error: e } = await fn(); if (e) { toast.error(jobError(e.message, "en")); return false; } flushJobEmails(); toast.success(ok); refresh(); return true; };
  if (error) return <p role="alert">Jobs could not load: {(error as Error).message}</p>;
  if (!data) return <p role="status">Loading jobs…</p>;
  if (edit) return <JobEditor job={edit.job} employer={{ id: edit.employer.id, name: edit.employer.name }} edition={edit.edition} lang="en" onDone={() => { setEdit(null); refresh(); }} />;
  const waiting = data.jobs.filter((j) => waitsForEditor(j as any)).length;
  return (
    <div className="space-y-5" data-testid="jobs-panel">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-2xl font-bold">BusinessHub Jobs</h2><div className="flex gap-4 text-sm">{JOB_EDITIONS.map((e) => <Link key={e} className="underline" to={jobsHref(e)}>Preview {HEADLINE[e].en}</Link>)}</div></div>
      <Tabs defaultValue="queue">
        <TabsList className="flex-wrap h-auto"><TabsTrigger value="queue">Review queue ({waiting})</TabsTrigger><TabsTrigger value="employers">Employers</TabsTrigger><TabsTrigger value="brief">Weekly brief</TabsTrigger><TabsTrigger value="totals">Totals</TabsTrigger><TabsTrigger value="settings">Launch & settings</TabsTrigger></TabsList>
        <TabsContent value="queue"><Queue {...{ data, act, setEdit }} /></TabsContent>
        <TabsContent value="employers"><Employers {...{ data, act, setEdit }} /></TabsContent>
        <TabsContent value="brief"><Brief data={data} /></TabsContent>
        <TabsContent value="totals"><Totals data={data} /></TabsContent>
        <TabsContent value="settings"><Settings {...{ data, act }} /></TabsContent>
      </Tabs>
    </div>
  );
}
type Act = (fn: () => PromiseLike<{ error: { message: string } | null }>, ok: string) => Promise<boolean>;
type SetEdit = (v: { job: Row | null; employer: Row; edition: JobEdition }) => void;

function Queue({ data, act, setEdit }: { data: Row; act: Act; setEdit: SetEdit }) {
  const [edition, setEdition] = useState(""), [company, setCompany] = useState(""), [status, setStatus] = useState("waiting"), [from, setFrom] = useState(""), [to, setTo] = useState("");
  const rows = (data.jobs as Row[]).filter((j) => {
    const day = (j.submitted_at ?? j.created_at).slice(0, 10), st = jobState(j as any);
    return (!edition || j.edition === edition) && (!company || j.employer_id === company) && (!from || day >= from) && (!to || day <= to) &&
      (status === "all" || (status === "waiting" ? waitsForEditor(j as any) : st === status));
  });
  const quick = [["waiting", "Waiting for an editor", data.jobs.filter((j: Row) => waitsForEditor(j as any)).length], ["draft", "Drafts", data.jobs.filter((j: Row) => j.status === "draft").length], ["published", "Live", data.jobs.filter((j: Row) => jobState(j as any) === "published").length]] as const;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Show">{quick.map(([k, label, n]) => <Button key={k} type="button" size="sm" variant={status === k ? "default" : "outline"} aria-pressed={status === k} onClick={() => setStatus(k)}>{label} ({n})</Button>)}</div>
      <div className="flex flex-wrap gap-2 items-end">
        <select aria-label="Country" className={sel} value={edition} onChange={(e) => setEdition(e.target.value)}><option value="">Both countries</option>{JOB_EDITIONS.map((e) => <option key={e} value={e}>{EDITION_NAME[e].en}</option>)}</select>
        <select aria-label="Company" className={sel} value={company} onChange={(e) => setCompany(e.target.value)}><option value="">All companies</option>{data.employers.map((e: Row) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
        <select aria-label="Status" className={sel} value={status} onChange={(e) => setStatus(e.target.value)}><option value="waiting">Waiting for an editor</option><option value="all">All statuses</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.en}</option>)}</select>
        <label className="text-xs">Submitted from <input type="date" className={sel} value={from} onChange={(e) => setFrom(e.target.value)} /></label><label className="text-xs">to <input type="date" className={sel} value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      {!rows.length && <p className="text-muted-foreground">Nothing here.</p>}
      {rows.map((j) => <QueueItem key={j.id} j={j} data={data} act={act} setEdit={setEdit} />)}
    </div>
  );
}

function QueueItem({ j, data, act, setEdit }: { j: Row; data: Row; act: Act; setEdit: SetEdit }) {
  const [checks, setChecks] = useState({ company: !!j.company_checked, link: !!j.link_checked });
  const [note, setNote] = useState(""), [busy, setBusy] = useState(false), [open, setOpen] = useState(false);
  const e = j.edition as JobEdition, st = jobState(j as any), emp = data.employers.find((x: Row) => x.id === j.employer_id), m = data.metrics.get(j.id), edited = st === "published" && j.revision_status === "pending_review";
  const history = useQuery({ queryKey: ["job-history", j.id], enabled: open, queryFn: async () => (await supabase.from("job_status_history").select("*").eq("job_id", j.id).order("created_at", { ascending: false })).data ?? [] });
  const review = async (action: string, ok: string) => { setBusy(true); if (await act(() => supabase.rpc("job_review", { _id: j.id, _action: action, _note: note || undefined }), ok)) setNote(""); setBusy(false); };
  // An editor's own draft and a submitted vacancy go live in one step; an employer's unfinished draft never does.
  const ready = st === "pending_review" || (st === "draft" && j.staff_entered);
  const contact = (Array.isArray(j.job_contacts) ? j.job_contacts[0] : j.job_contacts)?.email ?? "";
  const missing = ready ? jobProblems(e, toForm(j), contact) : [];
  const noCredit = st === "draft" && ready && emp && !openCredits(data.credits, data.jobs, emp.id, e);
  const publish = async () => { setBusy(true); await act(() => supabase.rpc("job_publish_now", { _id: j.id, _company: checks.company, _link: checks.link }), "Published"); setBusy(false); };
  const grant = async () => { setBusy(true); await act(() => supabase.rpc("job_grant_pilot", { _employer: j.employer_id, _edition: e }), `Free ${EDITION_NAME[e].en} listing added`); setBusy(false); };
  const shown = edited ? { ...j, ...j.pending_revision } : j;
  const mail = data.notices.find((n: Row) => n.job_id === j.id);
  return (
    <article className="border border-border p-4 bg-card space-y-3" data-testid="queue-item">
      <div className="flex flex-wrap items-center gap-2"><h3 className="font-serif text-lg font-bold">{j.title || "Untitled draft"}</h3><Badge variant="outline">{EDITION_NAME[e].en}</Badge><Badge>{STATUS[st].en}</Badge>{j.featured && <Badge variant="secondary">Featured</Badge>}{j.is_test && <Badge variant="destructive">Test</Badge>}{j.staff_entered && <Badge variant="outline">Entered by staff</Badge>}</div>
      <p className="text-sm">{emp?.name} · {emp?.directory_companies ? <Link className="underline" to={`/directory/company/${emp.directory_companies.slug}`}>{emp.directory_companies.company_name}</Link> : "no directory profile linked"} · private contact: {contact || "none"}</p>
      <p className="text-sm text-muted-foreground" data-testid="next-step">{st === "draft" && ready ? "BusinessHub: check it and publish." : nextStep(st, j.revision_status, "en")}{j.submitted_at ? ` Submitted ${jobDate(j.submitted_at, e, "en")}.` : ""}{j.published_at ? ` Published ${jobDate(j.published_at, e, "en")}, ends ${jobDate(j.expires_at, e, "en")}. ${m?.views ?? 0} views, ${m?.apply_clicks ?? 0} outbound Apply clicks.` : ""}{mail ? ` Last email (${mail.kind.replace(/_/g, " ")}): ${mail.status}.` : ""}</p>
      {edited && <div className="text-sm border-l-4 border-foreground pl-3"><p className="font-semibold">Proposed changes</p><ul>{JOB_FIELDS.filter((k) => String(j[k] ?? "") !== String(j.pending_revision[k] ?? "") && Number(j[k] ?? NaN) !== Number(j.pending_revision[k] ?? NaN)).map((k) => <li key={k} className="break-words"><span className="text-muted-foreground">{k.replace(/_/g, " ")}:</span> <del>{String(j[k] ?? "—").slice(0, 300)}</del> → <ins>{String(j.pending_revision[k] ?? "—").slice(0, 300)}</ins></li>)}</ul></div>}
      <div className="flex flex-wrap gap-4 text-sm"><Link className="underline" to={`/jobs/preview/${j.id}`}>Preview in {EDITION_NAME[e].en}</Link>{j.published_at && <Link className="underline" to={jobsHref(e, j.slug)}>Live page</Link>}{/^https:\/\//.test(shown.apply_url ?? "") && <a className="underline break-all" href={shown.apply_url} target="_blank" rel="noopener noreferrer">Application link ↗</a>}{jobApplicationEmail(shown.apply_url) && <a className="underline break-all" href={shown.apply_url}>Applications go to {jobApplicationEmail(shown.apply_url)!.email}</a>}<button type="button" className="underline" onClick={() => setOpen(!open)}>{open ? "Hide history" : "History"}</button></div>
      {open && <ul className="text-xs text-muted-foreground">{(history.data ?? []).map((h) => <li key={h.id}>{new Date(h.created_at).toLocaleString("en-GB", { timeZone: "Europe/Nicosia" })} · {h.from_status ?? "new"} → {h.to_status} · {h.action.replace(/_/g, " ")} · {h.actor_role}{h.actor_id ? ` (${h.actor_id.slice(0, 8)})` : ""}{h.reason ? ` · ${h.reason}` : ""}</li>)}</ul>}
      {missing.length > 0 && <div className="text-sm border-l-4 border-destructive pl-3"><p className="font-semibold">Fix before publishing</p><ul>{missing.map((k) => <li key={k}>{PROBLEM[k].en}</li>)}</ul></div>}
      {noCredit && <div className="flex flex-wrap items-center gap-3 border-l-4 border-foreground pl-3 text-sm"><p>{emp.name} has no free {EDITION_NAME[e].en} listing left.</p><Button size="sm" variant="outline" disabled={busy} onClick={grant}>Add 1 free {EDITION_NAME[e].en} listing</Button></div>}
      {ready && <div className="flex flex-wrap gap-4 text-sm"><label className="flex gap-2"><input type="checkbox" checked={checks.company} onChange={(x) => setChecks({ ...checks, company: x.target.checked })} />Company checked</label><label className="flex gap-2"><input type="checkbox" checked={checks.link} onChange={(x) => setChecks({ ...checks, link: x.target.checked })} />Application link checked</label></div>}
      {(["pending_review", "approved", "changes_requested"].includes(st) || edited) && <Textarea aria-label="Note for the employer" rows={2} maxLength={1000} placeholder="Note for the employer (needed to request changes or reject)" value={note} onChange={(x) => setNote(x.target.value)} />}
      <div className="flex flex-wrap gap-2">
        {ready && <Button size="sm" disabled={busy || !checks.company || !checks.link || missing.length > 0 || !!noCredit} onClick={publish}>Approve & publish</Button>}
        {st === "approved" && <Button size="sm" disabled={busy} onClick={() => review("publish", "Published")}>Publish</Button>}
        {["pending_review", "approved"].includes(st) && <Button size="sm" variant="outline" disabled={busy || !note.trim()} onClick={() => review("request_changes", "Changes requested")}>Request changes</Button>}
        {["pending_review", "approved", "changes_requested"].includes(st) && <Button size="sm" variant="destructive" disabled={busy || !note.trim()} onClick={() => review("reject", "Rejected. The credit was returned.")}>Reject</Button>}
        {edited && <><Button size="sm" disabled={busy} onClick={() => review("approve_edit", "The edit is live")}>Approve edit</Button><Button size="sm" variant="outline" disabled={busy || !note.trim()} onClick={() => review("edit_changes", "Changes requested")}>Request changes to edit</Button></>}
        {(["draft", "changes_requested"].includes(st) || (st === "published" && !edited)) && emp && <Button size="sm" variant="outline" onClick={() => setEdit({ job: j, employer: emp, edition: e })}>Edit for employer</Button>}
        {st === "published" && <Button size="sm" variant="outline" disabled={busy} onClick={() => window.confirm("Close this vacancy now? It cannot be reopened.") && act(() => supabase.rpc("job_close", { _id: j.id, _reason: note || undefined }), "Closed")}>Close</Button>}
      </div>
    </article>
  );
}

function Employers({ data, act, setEdit }: { data: Row; act: Act; setEdit: SetEdit }) {
  const [name, setName] = useState(""), [website, setWebsite] = useState(""), [test, setTest] = useState(false), [email, setEmail] = useState<Record<string, string>>({}), [reg, setReg] = useState<Record<string, string>>({});
  const link = async (e: Row) => {
    const no = (reg[e.id] ?? "").replace(/^\s*(HE|ΗΕ|C)\s*/i, "").trim();
    const { data: c } = await supabase.from("directory_companies").select("id,company_name").eq("registration_no", no).limit(2);
    if (c?.length !== 1) return toast.error("No single company has that registration number");
    if (window.confirm(`Link to ${c[0].company_name}?`)) act(() => supabase.from("job_employers").update({ directory_company_id: c[0].id }).eq("id", e.id), "Directory profile linked");
  };
  return (
    <div className="space-y-5">
      <form className="flex flex-wrap gap-2 items-center border border-border p-4" onSubmit={async (x) => { x.preventDefault(); if (await act(() => supabase.from("job_employers").insert({ name: name.trim(), website: website.trim() || null, is_test: test }), "Employer added")) { setName(""); setWebsite(""); setTest(false); } }}>
        <Input aria-label="Employer name" required minLength={2} maxLength={160} placeholder="Company name" className="w-60" value={name} onChange={(x) => setName(x.target.value)} /><Input aria-label="Employer website" type="url" pattern="https://.*" placeholder="https:// website (optional)" className="w-60" value={website} onChange={(x) => setWebsite(x.target.value)} />
        <label className="text-sm flex gap-2"><input type="checkbox" checked={test} onChange={(x) => setTest(x.target.checked)} />Test employer (its vacancies can never appear publicly)</label><Button>Add employer</Button>
      </form>
      {data.employers.map((e: Row) => {
        const credits = data.credits.filter((c: Row) => c.employer_id === e.id), pilot = (x: JobEdition) => credits.some((c: Row) => c.source === "pilot" && c.edition === x);
        return <article key={e.id} className="border border-border p-4 space-y-3 text-sm" data-testid="employer">
          <div className="flex flex-wrap gap-2 items-center"><h3 className="font-serif text-lg font-bold">{e.name}</h3>{e.is_test && <Badge variant="destructive">Test</Badge>}{e.directory_companies && <Link className="underline" to={`/directory/company/${e.directory_companies.slug}`}>{e.directory_companies.company_name}</Link>}</div>
          <p>Listings: {credits.length ? credits.map((c: Row) => `${c.source === "pilot" ? "free pilot" : c.featured ? "featured" : "standard"} · ${EDITION_NAME[c.edition as JobEdition].en} · ${data.jobs.filter((j: Row) => j.credit_id === c.id).length} of ${c.quantity} in use`).join("; ") : "none yet"}</p>
          <p>People: {e.job_employer_users.length ? e.job_employer_users.map((u: Row) => <span key={u.email} className="mr-3">{u.email} ({u.user_id ? "active" : "invited"}) <button type="button" className="underline" aria-label={`Remove ${u.email}`} onClick={() => window.confirm(`Remove ${u.email}?`) && act(() => supabase.from("job_employer_users").delete().eq("employer_id", e.id).eq("email", u.email), "Access removed")}>remove</button></span>) : "nobody yet"}</p>
          <div className="flex flex-wrap gap-2">
            {JOB_EDITIONS.filter((x) => !pilot(x)).map((x) => <Button key={x} size="sm" onClick={() => act(() => supabase.rpc("job_grant_pilot", { _employer: e.id, _edition: x }), `Free listing granted for ${EDITION_NAME[x].en}`)}>Grant free listing: {EDITION_NAME[x].en}</Button>)}
            {JOB_EDITIONS.map((x) => <Button key={x} size="sm" variant="outline" onClick={() => setEdit({ job: null, employer: e, edition: x })}>Enter vacancy: {EDITION_NAME[x].en}</Button>)}
          </div>
          <div className="flex flex-wrap gap-2">
            <form className="flex gap-2" onSubmit={async (x) => {
              x.preventDefault();
              const to = (email[e.id] ?? "").trim().toLowerCase();
              const known = e.job_employer_users.find((u: Row) => u.email === to);
              if (known?.user_id) { toast.info(`${to} already has access.`); setEmail({ ...email, [e.id]: "" }); return; }
              if (await act(() => giveEmployerAccess(e.id, to), known ? "Access was already given." : "Access given.")) {
                setEmail({ ...email, [e.id]: "" });
                if (e.is_test) return;
                if (await sendJobInvite(e.id, to)) toast.success(`Invitation email sent to ${to}.`);
                else toast.error(`Access given, but the invitation email to ${to} was not sent. Tell them to sign in with this address.`);
              }
            }}><Input aria-label={`Email to invite for ${e.name}`} type="email" required placeholder="Sign-in email to give access" className="h-9 w-64" value={email[e.id] ?? ""} onChange={(x) => setEmail({ ...email, [e.id]: x.target.value })} /><Button size="sm" variant="outline">Give access</Button></form>
            <form className="flex gap-2" onSubmit={(x) => { x.preventDefault(); link(e); }}><Input aria-label={`Registration number for ${e.name}`} required placeholder="Registration no., e.g. HE 6771" className="h-9 w-56" value={reg[e.id] ?? ""} onChange={(x) => setReg({ ...reg, [e.id]: x.target.value })} /><Button size="sm" variant="outline">Link profile</Button></form>
          </div>
        </article>; })}
    </div>
  );
}

function Brief({ data }: { data: Row }) {
  const [test, setTest] = useState(false), { placeName } = useJobLists();
  const text = (e: JobEdition) => weeklyBrief(e, data.jobs.filter((j: Row) => j.is_test === test).map((j: Row) => ({ ...localizeJob(j as any, e === "gr" ? "el" : "en"), company: data.employers.find((x: Row) => x.id === j.employer_id)?.name ?? "", place: placeName(j as any, e === "gr" ? "el" : "en") })) as any);
  return <div className="space-y-4"><p className="text-sm text-muted-foreground">Live vacancies published in the last seven days. Nothing is sent automatically.</p>
    <label className="text-sm flex gap-2"><input type="checkbox" checked={test} onChange={(e) => setTest(e.target.checked)} />Show test vacancies instead (for checking the format only)</label>
    <div className="grid lg:grid-cols-2 gap-4">{JOB_EDITIONS.map((e) => <div key={e} className="space-y-2"><div className="flex justify-between items-center"><h3 className="font-bold">{EDITION_NAME[e].en}</h3><Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(text(e)).then(() => toast.success("Copied"), () => toast.error("Copying was blocked. Select the text instead."))}>Copy</Button></div><Textarea readOnly rows={14} aria-label={`${EDITION_NAME[e].en} brief`} value={text(e)} /></div>)}</div></div>;
}

function Totals({ data }: { data: Row }) {
  const cols = [["active_jobs", "Active jobs"], ["employers", "Employers that published"], ["views", "Listing views"], ["apply_clicks", "Outbound Apply clicks"], ["paid_postings", "Paid postings"], ["repeat_paid_employers", "Repeat paid employers"]];
  return <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b border-border"><th className="p-2">Country</th>{cols.map(([k, l]) => <th key={k} className="p-2">{l}</th>)}</tr></thead><tbody>{data.totals.map((r: Row) => <tr key={r.edition} className="border-b border-border"><td className="p-2 font-semibold">{EDITION_NAME[r.edition as JobEdition].en}</td>{cols.map(([k]) => <td key={k} className="p-2">{r[k]}</td>)}</tr>)}</tbody></table><p className="text-xs text-muted-foreground mt-2">Test vacancies are left out. Views and clicks count only visitors who accepted reading statistics. An Apply click is a visit to the employer's page, not a completed application.</p></div>;
}

function Settings({ data, act }: { data: Row; act: Act }) {
  const { data: editions } = useJobEditions(), { categories, locations } = useJobLists();
  const [story, setStory] = useState(""), [storyEdition, setStoryEdition] = useState<JobEdition>("cy"), [price, setPrice] = useState<Record<string, string>>({});
  const flip = (e: JobEdition, patch: { public_enabled?: boolean; latest_block_enabled?: boolean }, ok: string) => act(() => supabase.from("job_editions").update({ ...patch, updated_at: new Date().toISOString() }).eq("edition", e), ok);
  const addStory = (x: React.FormEvent) => { x.preventDefault(); const id = /[0-9a-f]{8}-[0-9a-f-]{27}/i.exec(story)?.[0]; if (!id) return toast.error("Paste the story's full link"); act(() => supabase.from("job_article_blocks").upsert({ article_id: id, edition: storyEdition }), "Jobs block placed").then((ok) => ok && setStory("")); };
  return <div className="space-y-8 text-sm">
    <section className="grid md:grid-cols-2 gap-4">{JOB_EDITIONS.map((e) => <div key={e} className="border border-border p-4 space-y-3" data-testid={`launch-${e}`}><h3 className="font-serif text-lg font-bold">{EDITION_NAME[e].en}</h3>
      <label className="flex items-center gap-3"><Switch aria-label={`Public launch: ${EDITION_NAME[e].en}`} checked={!!editions?.[e]?.public_enabled} onCheckedChange={(v) => window.confirm(v ? `Open ${HEADLINE[e].en} to everyone and add it to the menu?` : `Hide ${HEADLINE[e].en} from the public?`) && flip(e, { public_enabled: v }, v ? "Jobs is public" : "Jobs is hidden")} />Public launch</label>
      <label className="flex items-center gap-3"><Switch aria-label={`Latest jobs block: ${EDITION_NAME[e].en}`} checked={!!editions?.[e]?.latest_block_enabled} onCheckedChange={(v) => flip(e, { latest_block_enabled: v }, "Saved")} />Latest jobs block on the homepage</label></div>)}</section>
    <section><h3 className="font-serif text-lg font-bold mb-2">Jobs block beside a story</h3><form className="flex flex-wrap gap-2" onSubmit={addStory}><Input aria-label="Story link" required placeholder="Story link" className="w-80" value={story} onChange={(e) => setStory(e.target.value)} /><select aria-label="Jobs country for the story" className={sel} value={storyEdition} onChange={(e) => setStoryEdition(e.target.value as JobEdition)}>{JOB_EDITIONS.map((e) => <option key={e} value={e}>{EDITION_NAME[e].en} jobs</option>)}</select><Button size="sm" variant="outline">Place block</Button></form><ul className="mt-2">{data.blocks.map((b: Row) => <li key={b.article_id}>{b.cna_articles?.title} · {EDITION_NAME[b.edition as JobEdition].en} <button type="button" className="underline" onClick={() => act(() => supabase.from("job_article_blocks").delete().eq("article_id", b.article_id), "Removed")}>remove</button></li>)}</ul></section>
    <section><h3 className="font-serif text-lg font-bold">Paid listings</h3><p className="text-muted-foreground mb-2">A product can go on sale only once it has a price. Free pilot listings work without this.</p>
      <ul className="space-y-2">{data.products.map((p: Row) => { const k = `${p.edition}-${p.kind}`, v = price[k] ?? (p.price_cents ? String(p.price_cents / 100) : ""); return <li key={k} className="flex flex-wrap items-center gap-3"><span className="w-72">{EDITION_NAME[p.edition as JobEdition].en} · {PRODUCT[p.kind]}</span><Input aria-label={`Price ${k}`} type="number" min={1} step="0.01" placeholder="Price in €" className="h-9 w-32" value={v} onChange={(e) => setPrice({ ...price, [k]: e.target.value })} /><Button size="sm" variant="outline" disabled={!(Number(v) >= 1)} onClick={() => act(() => supabase.from("job_products").update({ price_cents: Math.round(Number(v) * 100) }).eq("edition", p.edition).eq("kind", p.kind), "Price saved")}>Save price</Button><label className="flex items-center gap-2"><Switch aria-label={`On sale ${k}`} disabled={!p.price_cents} checked={p.active} onCheckedChange={(on) => act(() => supabase.from("job_products").update({ active: on }).eq("edition", p.edition).eq("kind", p.kind), on ? "On sale" : "Off sale")} />On sale</label></li>; })}</ul></section>
    <div className="grid lg:grid-cols-2 gap-8"><Labels title="Categories" rows={categories} save={(r) => act(() => supabase.from("job_categories").upsert(r), "Saved")} />{JOB_EDITIONS.map((e) => <Labels key={e} title={`Locations: ${EDITION_NAME[e].en}`} rows={locations.filter((l) => l.edition === e)} save={(r) => act(() => supabase.from("job_locations").upsert({ ...r, edition: e }), "Saved")} />)}</div>
  </div>;
}

type LabelRow = { slug: string; label_en: string; label_el: string; active: boolean; sort_order: number };
function Labels({ title, rows, save }: { title: string; rows: LabelRow[]; save: (r: LabelRow) => Promise<boolean> }) {
  const [draft, setDraft] = useState<Record<string, LabelRow>>({});
  const blank: LabelRow = { slug: "", label_en: "", label_el: "", active: true, sort_order: 50 };
  return <section><h3 className="font-serif text-lg font-bold mb-2">{title}</h3><ul className="space-y-2">{[...rows, { ...blank, slug: "+" }].map((r) => { const d = draft[r.slug] ?? r, isNew = r.slug === "+", put = (p: Partial<LabelRow>) => setDraft({ ...draft, [r.slug]: { ...d, ...p } });
    return <li key={r.slug} className="flex flex-wrap gap-2 items-center"><Input aria-label={`${title} ${isNew ? "new" : r.slug} in English`} placeholder="New, in English" className="h-9 w-44" value={d.label_en} onChange={(e) => put({ label_en: e.target.value })} /><Input aria-label={`${title} ${isNew ? "new" : r.slug} in Greek`} placeholder="In Greek" className="h-9 w-44" value={d.label_el} onChange={(e) => put({ label_el: e.target.value })} />{!isNew && r.slug !== "other" && <label className="flex gap-1"><input type="checkbox" checked={d.active} onChange={(e) => put({ active: e.target.checked })} />shown</label>}
      <Button size="sm" variant="outline" disabled={!d.label_en.trim() || !d.label_el.trim() || (!isNew && !draft[r.slug])} onClick={async () => { const slug = isNew ? d.label_en.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : r.slug; if (isNew && rows.some((x) => x.slug === slug)) return toast.error("That name already exists"); if (await save({ slug, label_en: d.label_en.trim(), label_el: d.label_el.trim(), active: d.active, sort_order: d.sort_order })) setDraft((x) => { const n = { ...x }; delete n[r.slug]; return n; }); }}>{isNew ? "Add" : "Save"}</Button></li>; })}</ul></section>;
}
