import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { LoginModal } from "@/components/auth/LoginModal";
import { SEOHead } from "@/components/SEOHead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { JobsShell } from "@/components/jobs/JobsShell";
import { JobEditor } from "@/components/jobs/JobEditor";
import { JobLink } from "@/components/jobs/JobCard";
import { useJobAccess, useJobEditions } from "@/hooks/useJobs";
import { useSiteLang } from "@/lib/siteLang";
import { flushJobEmails } from "@/lib/jobActions";
import { EDITION_NAME, JOB_EDITIONS, STATUS, jobDate, jobError, jobsHref, jobState, nextStep, type JobEdition } from "@/lib/jobs";

type Row = Record<string, any>;
export const creditsLeft = (credits: Row[], jobs: Row[], e: JobEdition) =>
  credits.filter((c) => c.edition === e && (!c.expires_at || new Date(c.expires_at) > new Date())).reduce((n, c) => n + Math.max(0, c.quantity - jobs.filter((j) => j.credit_id === c.id).length), 0);

export default function EmployerJobsPage() {
  const lang = useSiteLang(), t = (en: string, el: string) => (lang === "el" ? el : en);
  const { user, access, loading } = useJobAccess(), { data: editions } = useJobEditions(), qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const [login, setLogin] = useState<"login" | "register" | null>(null);
  const [name, setName] = useState(""), [busy, setBusy] = useState(false);
  const [company, setCompany] = useState<string | null>(null);
  const employer = access.employers.find((e) => e.id === company) ?? access.employers[0];
  const startNew = params.get("new"), editId = params.get("edit");
  const go = (k: "new" | "edit" | null, v = "") => setParams((p) => { const n = new URLSearchParams(p); n.delete("new"); n.delete("edit"); if (k) n.set(k, v); return n; });
  const register = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("job_create_employer", { _name: name.trim() });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["job-access"] }),
    onError: (error: { message: string }) => toast.error(error.message),
  });

  const { data } = useQuery({ queryKey: ["my-jobs", employer?.id], enabled: !!employer, queryFn: async () => {
    const [jobs, credits, metrics, orders, history] = await Promise.all([
      supabase.from("job_postings").select("*").eq("employer_id", employer!.id).order("created_at", { ascending: false }).limit(500),
      supabase.from("job_credits").select("*").eq("employer_id", employer!.id).order("created_at", { ascending: false }),
      supabase.rpc("job_metrics"), supabase.from("mp_orders").select("*").eq("job_employer_id", employer!.id).order("created_at", { ascending: false }),
      supabase.from("job_status_history").select("*").order("created_at", { ascending: false }).limit(300),
    ]);
    const bad = [jobs, credits, metrics, orders, history].find((r) => r.error);
    if (bad?.error) throw bad.error;
    return { jobs: jobs.data ?? [], credits: credits.data ?? [], metrics: new Map((metrics.data ?? []).map((m) => [m.job_id, m])), orders: orders.data ?? [], history: history.data ?? [] };
  } });

  const act = async (fn: () => PromiseLike<{ error: { message: string } | null }>, ok: string) => {
    setBusy(true);
    const { error } = await fn();
    setBusy(false);
    if (error) return toast.error(jobError(error.message, lang));
    flushJobEmails(); toast.success(ok);
    qc.invalidateQueries({ queryKey: ["my-jobs"] }); qc.invalidateQueries({ queryKey: ["jobs"] });
  };
  const date = (d: string | null, e: JobEdition) => jobDate(d, e, lang);

  let body: React.ReactNode;
  if (loading) body = <p role="status" className="py-16 text-center">{t("Loading…", "Φόρτωση…")}</p>;
  else if (!user) body = (
    <div className="border border-border p-8 max-w-xl space-y-4">
      <p>{t("Sign in with your BusinessHub account to register your company and get your first Cyprus job listing free.", "Συνδεθείτε με τον λογαριασμό σας στο BusinessHub για να εγγράψετε την εταιρεία σας και να λάβετε δωρεάν την πρώτη αγγελία στην Κύπρο.")}</p>
      <div className="flex gap-3"><Button onClick={() => setLogin("login")}>{t("Sign in", "Σύνδεση")}</Button><Button variant="outline" onClick={() => setLogin("register")}>{t("Create an account", "Δημιουργία λογαριασμού")}</Button></div>
    </div>);
  else if (!employer) body = (
    <form className="border border-border p-8 max-w-xl space-y-4" onSubmit={(e) => { e.preventDefault(); register.mutate(); }}>
      <h2 className="font-serif text-xl font-bold">{t("Your first Cyprus job listing is free", "Η πρώτη αγγελία σας στην Κύπρο είναι δωρεάν")}</h2>
      <p>{t("Register your company to receive one free Cyprus listing. Every vacancy is reviewed by an editor before publication.", "Εγγράψτε την εταιρεία σας για να λάβετε μία δωρεάν αγγελία στην Κύπρο. Κάθε αγγελία ελέγχεται από τη σύνταξη πριν δημοσιευθεί.")}</p>
      <Label htmlFor="employer-name">{t("Company name", "Επωνυμία εταιρείας")}</Label><Input id="employer-name" required minLength={2} maxLength={160} value={name} onChange={(e) => setName(e.target.value)} />
      <Button disabled={register.isPending}>{t("Register company", "Εγγραφή εταιρείας")}</Button>
      {editions && !Object.values(editions).some((e) => e.public_enabled) && <p className="text-sm text-muted-foreground">{t("The public job boards are not launched yet. You can prepare and submit your vacancy now.", "Οι δημόσιες σελίδες αγγελιών δεν έχουν ανοίξει ακόμη. Μπορείτε να ετοιμάσετε και να υποβάλετε την αγγελία σας τώρα.")}</p>}
      {access.admin && <Link className="underline" to="/editorial?tab=jobs">{t("Open the Jobs tab in Editorial", "Άνοιγμα της καρτέλας Jobs στη σύνταξη")}</Link>}
    </form>
  );
  else if (!data) body = <p role="status" className="py-16 text-center">{t("Loading…", "Φόρτωση…")}</p>;
  else {
    const editing = editId ? data.jobs.find((j) => j.id === editId) : null;
    if (editing || startNew === "cy" || startNew === "gr") body = <JobEditor key={editing?.id ?? startNew} job={editing ?? null} employer={employer} edition={(editing?.edition ?? startNew) as JobEdition} lang={lang} onDone={() => go(null)} />;
    else body = (
      <div className="space-y-8">
        {access.employers.length > 1 && <select aria-label={t("Company", "Εταιρεία")} className="h-10 border border-input bg-background px-3" value={employer.id} onChange={(e) => setCompany(e.target.value)}>{access.employers.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</select>}
        <div className="grid sm:grid-cols-2 gap-4">{JOB_EDITIONS.map((e) => (
          <div key={e} className="border border-border p-5 flex items-center justify-between gap-4" data-testid={`credits-${e}`}>
            <div><p className="font-serif text-lg font-bold">{EDITION_NAME[e][lang]}</p><p className="text-sm text-muted-foreground">{t("Listings available:", "Διαθέσιμες αγγελίες:")} <strong className="text-foreground">{creditsLeft(data.credits, data.jobs, e)}</strong></p></div>
            <Button onClick={() => go("new", e)}>{t("Post a job", "Δημοσιεύστε αγγελία")}</Button>
          </div>))}</div>
        <section><h2 className="font-serif text-2xl font-bold border-b-2 border-foreground pb-1">{t("My jobs", "Οι αγγελίες μου")}</h2>
          {!data.jobs.length && <p className="py-8 text-muted-foreground">{t("No vacancies yet.", "Δεν υπάρχουν ακόμη αγγελίες.")}</p>}
          <ul className="divide-y divide-border">{data.jobs.map((j) => {
            const e = j.edition as JobEdition, st = jobState(j), m = data.metrics.get(j.id), other: JobEdition = e === "cy" ? "gr" : "cy", h = data.history.filter((x) => x.job_id === j.id);
            const canEdit = ["draft", "changes_requested"].includes(st) || (st === "published" && j.revision_status !== "pending_review");
            return <li key={j.id} className="py-5" data-testid="my-job">
              <div className="flex flex-wrap items-center gap-2"><h3 lang={j.language} className="font-serif text-lg font-bold">{j.title || t("Untitled draft", "Πρόχειρο χωρίς τίτλο")}</h3><Badge variant="outline">{EDITION_NAME[e][lang]}</Badge><Badge>{STATUS[st][lang]}</Badge>{j.is_test && <Badge variant="destructive">{t("Test", "Δοκιμή")}</Badge>}</div>
              <p className="text-sm mt-1" data-testid="next-step">{nextStep(st, j.revision_status, lang)}</p>
              {j.editor_note && <p className="text-sm mt-1 border-l-4 border-destructive pl-3"><strong>{t("Editor's note:", "Σημείωση σύνταξης:")}</strong> {j.editor_note}</p>}
              {j.published_at && <p className="text-xs text-muted-foreground mt-1">{t("Published", "Δημοσιεύθηκε")} {date(j.published_at, e)} · {t("Ends", "Λήγει")} {date(j.expires_at, e)} · {t("Views", "Προβολές")}: {m?.views ?? 0} · {m?.apply_clicks ?? 0} {t("outbound Apply clicks (not applications)", "κλικ προς τη σελίδα αίτησης (όχι αιτήσεις)")}</p>}
              <div className="flex flex-wrap gap-2 mt-3">
                {canEdit && <Button size="sm" onClick={() => go("edit", j.id)}>{t("Edit", "Επεξεργασία")}</Button>}
                <Button size="sm" variant="outline" asChild>{j.published_at && !j.pending_revision ? <JobLink to={jobsHref(e, j.slug)}>{t("View", "Προβολή")}</JobLink> : <Link to={`/jobs/preview/${j.id}?lang=${lang}`}>{t("Preview", "Προεπισκόπηση")}</Link>}</Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => act(() => supabase.rpc("job_duplicate", { _id: j.id, _edition: e }), t("Draft copied.", "Το πρόχειρο αντιγράφηκε."))}>{t("Copy", "Αντιγραφή")}</Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => act(() => supabase.rpc("job_duplicate", { _id: j.id, _edition: other }), t("Draft copied. Update the location and description.", "Το πρόχειρο αντιγράφηκε. Ενημερώστε τοποθεσία και περιγραφή."))}>{t("Copy to", "Αντιγραφή:")} {EDITION_NAME[other][lang]}</Button>
                {["pending_review", "changes_requested", "approved"].includes(st) && <Button size="sm" variant="ghost" disabled={busy} onClick={() => act(() => supabase.rpc("job_withdraw", { _id: j.id }), t("Withdrawn. The listing credit is available again.", "Αποσύρθηκε. Η πίστωση είναι ξανά διαθέσιμη."))}>{t("Withdraw", "Απόσυρση")}</Button>}
                {st === "published" && j.revision_status && <Button size="sm" variant="ghost" disabled={busy} onClick={() => act(() => supabase.rpc("job_withdraw", { _id: j.id }), t("The edit was discarded.", "Η αλλαγή απορρίφθηκε."))}>{t("Discard edit", "Απόρριψη αλλαγής")}</Button>}
                {st === "published" && <Button size="sm" variant="ghost" disabled={busy} onClick={() => window.confirm(t("Close this vacancy now? It cannot be reopened.", "Να κλείσει τώρα η αγγελία; Δεν μπορεί να ανοίξει ξανά.")) && act(() => supabase.rpc("job_close", { _id: j.id }), t("Vacancy closed.", "Η αγγελία έκλεισε."))}>{t("Close vacancy", "Κλείσιμο αγγελίας")}</Button>}
                {st === "draft" && <Button size="sm" variant="ghost" disabled={busy} onClick={() => window.confirm(t("Delete this draft?", "Διαγραφή προχείρου;")) && act(() => supabase.rpc("job_delete_draft", { _id: j.id }), t("Draft deleted.", "Το πρόχειρο διαγράφηκε."))}>{t("Delete", "Διαγραφή")}</Button>}
              </div>
              {h.length > 1 && <details className="text-xs mt-2"><summary className="cursor-pointer">{t("History", "Ιστορικό")}</summary><ul className="mt-1 space-y-0.5 text-muted-foreground">{h.map((x) => <li key={x.id}>{date(x.created_at, e)} · {STATUS[x.to_status]?.[lang]} · {x.actor_role === "employer" ? t("Employer", "Εργοδότης") : "BusinessHub"}{x.reason ? ` · ${x.reason}` : ""}</li>)}</ul></details>}
            </li>; })}</ul></section>
        <section className="text-sm"><h2 className="font-serif text-xl font-bold border-b border-border pb-1 mb-2">{t("Listing credits and orders", "Πιστώσεις και παραγγελίες")}</h2>
          {!data.credits.length && <p className="text-muted-foreground">{t("No listing credits yet. Ask info@businesshub.cy for a pilot listing.", "Δεν υπάρχουν πιστώσεις. Ζητήστε δοκιμαστική αγγελία από το info@businesshub.cy.")}</p>}
          <ul className="space-y-1">{data.credits.map((c) => { const used = data.jobs.filter((j) => j.credit_id === c.id); return <li key={c.id}>{c.source === "pilot" ? t("Free pilot listing", "Δωρεάν δοκιμαστική αγγελία") : c.featured ? t("Featured listing", "Προβεβλημένη αγγελία") : t("Standard listings", "Απλές αγγελίες")} · {EDITION_NAME[c.edition as JobEdition][lang]} · {c.quantity} {t("total", "σύνολο")}, {used.filter((j) => !j.published_at).length} {t("reserved", "δεσμευμένες")}, {used.filter((j) => j.published_at).length} {t("used", "χρησιμοποιημένες")}</li>; })}
            {data.orders.map((o) => <li key={o.id}>{o.description} · €{(o.amount_cents / 100).toFixed(2)} · {o.status} · {jobDate(o.created_at, "cy", lang)}</li>)}</ul></section>
      </div>);
  }
  return (
    <JobsShell lang={lang}>
      <SEOHead title={t("My Jobs", "Οι αγγελίες μου")} robots="noindex" />
      <header className="border-b-4 border-double border-foreground pb-4 mb-6"><h1 className="font-serif text-4xl font-bold">{t("My Jobs", "Οι αγγελίες μου")}</h1>{employer && <p className="text-muted-foreground mt-1">{employer.name}</p>}</header>
      {body}
      <LoginModal isOpen={!!login} onClose={() => setLogin(null)} defaultTab={login ?? "login"} marketplace />
    </JobsShell>
  );
}
