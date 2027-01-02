import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { uploadMarketplaceImage } from "@/components/marketplace/upload";
import { Pick } from "@/components/jobs/Pick";
import { logoUrl, useJobLists } from "@/hooks/useJobs";
import { flushJobEmails } from "@/lib/jobActions";
import { ARRANGEMENTS, EDITION_NAME, LANGUAGES, LEVELS, PERIODS, PROBLEM, TEXT_FIELDS, TYPES, emptyJob, jobError, jobProblems, otherLang, toForm, todayIn, type JobEdition, type JobField, type JobForm, type Lang } from "@/lib/jobs";

type Row = Record<string, any>;
/** Create, resume or revise one vacancy. Edits of a live vacancy are kept apart until an editor approves them. */
export function JobEditor({ job, employer, edition, lang, onDone }: { job: Row | null; employer: { id: string; name: string }; edition: JobEdition; lang: Lang; onDone: () => void }) {
  const contact = useQuery({ queryKey: ["job-contact", job?.id ?? "new"], gcTime: 0, queryFn: async () => (job ? (await supabase.from("job_contacts").select("email").eq("job_id", job.id).maybeSingle()).data?.email ?? "" : "") });
  if (contact.isLoading) return <p role="status">{lang === "el" ? "Φόρτωση…" : "Loading…"}</p>;
  return <Editor {...{ job, employer, edition, lang, onDone }} savedContact={contact.data ?? ""} />;
}

function Editor({ job, employer, edition, lang, onDone, savedContact }: Parameters<typeof JobEditor>[0] & { savedContact: string }) {
  const t = (en: string, el: string) => (lang === "el" ? el : en);
  const { user } = useAuth(), qc = useQueryClient(), { categories, locations } = useJobLists();
  const live = job?.status === "published";
  const [id, setId] = useState<string | null>(job?.id ?? null);
  const [f, setF] = useState<JobForm>(job ? toForm(job.pending_revision ?? job) : emptyJob(lang));
  const [contact, setContact] = useState(savedContact || (job ? "" : user?.email ?? ""));
  const [problems, setProblems] = useState<string[]>([]);
  const [featured, setFeatured] = useState(!!job?.featured);
  const [both, setBoth] = useState(() => TEXT_FIELDS.some((k) => f[`${k}_tr`]));
  const [busy, setBusy] = useState(false);
  const set = (k: JobField) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const hasFeatured = useQuery({ queryKey: ["job-credits", employer.id], queryFn: async () => (await supabase.from("job_credits").select("*").eq("employer_id", employer.id)).data ?? [] }).data?.some((c) => c.featured && c.edition === edition && c.quantity > 0);

  const run = async (fn: () => Promise<void>) => { setBusy(true); try { await fn(); } catch (e) { toast.error(jobError((e as Error).message, lang)); } setBusy(false); };
  const save = async () => {
    const { data, error } = await supabase.rpc("job_save", { _id: id as string, _employer: employer.id, _edition: edition, _data: f, _contact: contact });
    if (error) throw error;
    setId(data); qc.invalidateQueries({ queryKey: ["my-jobs"] }); qc.invalidateQueries({ queryKey: ["jobs-admin"] }); qc.removeQueries({ queryKey: ["job-contact", data] });
    return data as string;
  };
  const submit = () => {
    const bad = jobProblems(edition, f, contact);
    setProblems(bad);
    if (bad.length) { toast.error(t("Some details still need attention.", "Ορισμένα στοιχεία χρειάζονται διόρθωση.")); document.getElementById(`job-${bad[0]}`)?.focus(); return; }
    run(async () => {
      const jobId = await save();
      const { error } = await supabase.rpc("job_submit", { _id: jobId, _featured: featured });
      if (error) throw error;
      flushJobEmails();
      toast.success(t("Sent for review.", "Στάλθηκε για έλεγχο."));
      qc.invalidateQueries({ queryKey: ["my-jobs"] }); qc.invalidateQueries({ queryKey: ["job-credits"] }); qc.invalidateQueries({ queryKey: ["jobs-admin"] });
      onDone();
    });
  };
  const upload = (file?: File) => file && user && run(async () => {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error(t("Use a PNG, JPG or WebP logo.", "Χρησιμοποιήστε λογότυπο PNG, JPG ή WebP."));
    const url = await uploadMarketplaceImage(user.id, file, 1024);
    set("logo_path")(url.split("/banner-images/")[1]);
  });

  const field = (k: string, label: string, node: React.ReactNode, hint?: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={`job-${k}`}>{label}</Label>{node}
      {problems.includes(k) ? <p className="text-sm text-destructive" role="alert">{PROBLEM[k][lang]}</p> : hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
  const input = (k: JobField, label: string, extra: React.ComponentProps<typeof Input> = {}, hint?: string) => field(k, label, <Input id={`job-${k}`} value={f[k]} onChange={(e) => set(k)(e.target.value)} {...extra} />, hint);
  const area = (k: JobField, label: string, max: number, hint?: string) => field(k, label, <Textarea id={`job-${k}`} rows={6} maxLength={max} value={f[k]} onChange={(e) => set(k)(e.target.value)} />, hint);
  const choose = (k: JobField, label: string, options: [string, string][]) => field(k, label, <Pick id={`job-${k}`} label={label} value={f[k]} onChange={set(k)} options={options} empty={t("Choose…", "Επιλέξτε…")} invalid={problems.includes(k)} />);
  const opts = (m: Record<string, { en: string; el: string }>) => Object.entries(m).map(([k, v]) => [k, v[lang]] as [string, string]);
  const named = (r: { slug: string; label_en: string; label_el: string }) => [r.slug, lang === "el" ? r.label_el : r.label_en] as [string, string];
  const opt = t("optional", "προαιρετικό");
  const second = LANGUAGES[otherLang(f.language as Lang)][lang], inSecond = (label: string) => `${label} – ${second}`;
  const dropSecond = () => { if (TEXT_FIELDS.some((k) => f[`${k}_tr`]) && !window.confirm(t(`Remove the ${second} text?`, "Να αφαιρεθεί το κείμενο της δεύτερης γλώσσας;"))) return; setF((x) => ({ ...x, ...Object.fromEntries(TEXT_FIELDS.map((k) => [`${k}_tr`, ""])) })); setBoth(false); };

  return (
    <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); submit(); }} data-testid="job-editor">
      <div>
        <h2 className="font-serif text-2xl font-bold">{job ? t("Edit vacancy", "Επεξεργασία αγγελίας") : t("Post a job", "Δημοσιεύστε αγγελία")}</h2>
        <p className="text-sm text-muted-foreground">{employer.name} · {EDITION_NAME[edition][lang]}</p>
        {live && <p className="mt-2 border-l-4 border-foreground pl-3 text-sm">{t("This vacancy is live. The approved version stays visible until an editor approves your changes.", "Η αγγελία είναι δημοσιευμένη. Το εγκεκριμένο κείμενο παραμένει ορατό μέχρι να εγκριθούν οι αλλαγές σας.")}</p>}
        {job?.editor_note && <p className="mt-2 border-l-4 border-destructive pl-3 text-sm"><strong>{t("Editor's note:", "Σημείωση σύνταξης:")}</strong> {job.editor_note}</p>}
      </div>
      <fieldset className="grid md:grid-cols-2 gap-5"><legend className="font-serif text-lg font-bold mb-3">{t("The role", "Η θέση")}</legend>
        {input("title", t("Job title", "Τίτλος θέσης"), { maxLength: 120 })}
        {choose("language", t("Listing language", "Γλώσσα αγγελίας"), opts(LANGUAGES))}
        {choose("category", t("Category", "Κατηγορία"), categories.filter((c) => c.active).map(named))}
        {choose("location", `${t("Location", "Τοποθεσία")} (${opt})`, locations.filter((x) => x.edition === edition && x.active).map(named))}
        {f.location === "other" && input("location_other", t("Name of the location", "Όνομα τοποθεσίας"), { maxLength: 80 })}
        {choose("work_arrangement", `${t("Work arrangement", "Τρόπος εργασίας")} (${opt})`, opts(ARRANGEMENTS))}
        {f.work_arrangement === "remote" && input("remote_eligibility", t("Where can candidates be based?", "Πού μπορούν να βρίσκονται οι υποψήφιοι;"), { maxLength: 160, placeholder: t("e.g. Cyprus or any EU country", "π.χ. Ελλάδα ή άλλη χώρα της ΕΕ") })}
        {choose("employment_type", `${t("Employment type", "Τύπος απασχόλησης")} (${opt})`, opts(TYPES))}
        {choose("experience_level", `${t("Experience level", "Επίπεδο εμπειρίας")} (${opt})`, opts(LEVELS))}
      </fieldset>
      <fieldset className="grid gap-5"><legend className="font-serif text-lg font-bold mb-3">{t("Description", "Περιγραφή")}</legend>
        {area("summary", `${t("Job card summary", "Σύνοψη αγγελίας")} (${opt})`, 500)}
        {area("description", t("Job description", "Περιγραφή θέσης"), 8000, t("At least 50 characters. Start a line with “- ” for a list.", "Τουλάχιστον 50 χαρακτήρες. Αρχίστε μια γραμμή με «- » για λίστα."))}
        {area("responsibilities", t("Responsibilities", "Αρμοδιότητες"), 6000)}
        {area("requirements", t("Requirements", "Απαιτούμενα προσόντα"), 6000)}
        {area("benefits", `${t("Benefits", "Παροχές")} (${opt})`, 4000)}
      </fieldset>
      <fieldset id="job-translation" tabIndex={-1} className="grid gap-5"><legend className="font-serif text-lg font-bold mb-3">{t("Second language", "Δεύτερη γλώσσα")} ({opt})</legend>
        <p className="text-sm text-muted-foreground">{t("One listing, one link: readers see the text in the language they browse in.", "Μία αγγελία, ένας σύνδεσμος: οι αναγνώστες βλέπουν το κείμενο στη γλώσσα που διαβάζουν.")}</p>
        {problems.includes("translation") && <p className="text-sm text-destructive" role="alert">{PROBLEM.translation[lang]}</p>}
        {both ? <>
          {input("title_tr", inSecond(t("Job title", "Τίτλος θέσης")), { maxLength: 120 })}
          {area("summary_tr", inSecond(t("Job card summary", "Σύνοψη αγγελίας")), 500)}
          {area("description_tr", inSecond(t("Job description", "Περιγραφή θέσης")), 8000)}
          {area("responsibilities_tr", inSecond(t("Responsibilities", "Αρμοδιότητες")), 6000)}
          {area("requirements_tr", inSecond(t("Requirements", "Απαιτούμενα προσόντα")), 6000)}
          {area("benefits_tr", inSecond(t("Benefits", "Παροχές")), 4000)}
          <Button type="button" variant="outline" className="justify-self-start" onClick={dropSecond}>{t("Remove second language", "Αφαίρεση δεύτερης γλώσσας")}</Button>
        </> : <Button type="button" variant="outline" className="justify-self-start" onClick={() => setBoth(true)}>{t("Add text in", "Προσθήκη κειμένου:")} {second}</Button>}
      </fieldset>
      <fieldset className="grid md:grid-cols-2 gap-5"><legend className="font-serif text-lg font-bold mb-3">{t("Applications and pay", "Αιτήσεις και αποδοχές")}</legend>
        {input("apply_url", t("Application website or email link", "Ιστότοπος ή σύνδεσμος email αίτησης"), { placeholder: "https:// or mailto:hr@example.com?subject=Job%20title", maxLength: 1000 })}
        {input("deadline", `${t("Application deadline", "Προθεσμία αίτησης")} (${opt})`, { type: "date", min: todayIn(edition) }, t("The listing ends after this day, or after 30 days.", "Η αγγελία λήγει μετά την ημέρα αυτή ή μετά από 30 ημέρες."))}
        <div className="grid grid-cols-2 gap-3">{field("salary", `${t("Salary from", "Μισθός από")} (${opt})`, <Input id="job-salary" type="number" min={0} step="any" value={f.salary_min} onChange={(e) => set("salary_min")(e.target.value)} />)}{input("salary_max", `${t("Salary to", "Μισθός έως")} (${opt})`, { type: "number", min: 0, step: "any" })}</div>
        <div className="grid grid-cols-2 gap-3">{choose("salary_currency", t("Currency", "Νόμισμα"), [["EUR", "EUR €"], ["USD", "USD $"], ["GBP", "GBP £"]])}{choose("salary_period", t("Pay period", "Περίοδος αμοιβής"), opts(PERIODS))}</div>
        {field("contact", t("Private contact email", "Ιδιωτικό email επικοινωνίας"), <Input id="job-contact" type="email" value={contact} onChange={(e) => setContact(e.target.value)} maxLength={200} />, t("Only BusinessHub editors see this.", "Το βλέπει μόνο η σύνταξη του BusinessHub."))}
        {field("logo", `${t("Company logo", "Λογότυπο εταιρείας")} (${opt})`, <div className="flex items-center gap-3">{f.logo_path && <img src={logoUrl(f.logo_path)!} alt={t("Uploaded logo", "Λογότυπο")} className="h-12 w-12 object-contain border border-border" />}<Input id="job-logo" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(e.target.files?.[0])} />{f.logo_path && <Button type="button" variant="ghost" size="sm" onClick={() => set("logo_path")("")}>{t("Remove", "Αφαίρεση")}</Button>}</div>, t("PNG, JPG or WebP, up to 1 MB.", "PNG, JPG ή WebP, έως 1 MB."))}
      </fieldset>
      {!live && hasFeatured && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={featured} disabled={!!job?.credit_id} onChange={(e) => setFeatured(e.target.checked)} />{t("Use a featured listing credit", "Χρήση πίστωσης προβεβλημένης αγγελίας")}</label>}
      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <Button type="submit" disabled={busy}>{live ? t("Submit changes for review", "Υποβολή αλλαγών για έλεγχο") : t("Submit for review", "Υποβολή για έλεγχο")}</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={() => run(async () => { await save(); toast.success(t("Saved.", "Αποθηκεύτηκε.")); })}>{live ? t("Save changes", "Αποθήκευση αλλαγών") : t("Save draft", "Αποθήκευση προχείρου")}</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={() => run(async () => { const tab = window.open("", "_blank"); try { const jobId = await save(); const u = `/jobs/preview/${jobId}?lang=${lang}`; tab ? tab.location.replace(u) : window.location.assign(u); } catch (e) { tab?.close(); throw e; } })}>{t("Save and preview", "Αποθήκευση και προεπισκόπηση")}</Button>
        <Button type="button" variant="ghost" onClick={onDone}>{t("Back", "Πίσω")}</Button>
        {id && <Link className="self-center text-sm underline" to={`/jobs/preview/${id}?lang=${lang}`}>{t("Open last saved preview", "Άνοιγμα τελευταίας προεπισκόπησης")}</Link>}
      </div>
    </form>
  );
}
