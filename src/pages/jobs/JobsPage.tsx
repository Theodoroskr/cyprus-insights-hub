import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import NotFound from "@/pages/NotFound";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { JobsShell } from "@/components/jobs/JobsShell";
import { JobCard, JobLink } from "@/components/jobs/JobCard";
import { Pick } from "@/components/jobs/Pick";
import { useJobLists, useJobsOpen } from "@/hooks/useJobs";
import { useSiteLang } from "@/lib/siteLang";
import { ARRANGEMENTS, EDITION_NAME, HEADLINE, JOBS_PAGE_SIZE, JOB_EDITIONS, LEVELS, TYPES, employerHref, jobsAppPath, jobsHref, type JobEdition, type JobSearchResult } from "@/lib/jobs";

const FILTERS = ["location", "category", "level", "type", "arrangement"] as const;

export default function JobsPage({ edition }: { edition: JobEdition }) {
  const lang = useSiteLang(), t = (en: string, el: string) => (lang === "el" ? el : en);
  const { launched, open, loading, access } = useJobsOpen(edition);
  const { categories, locations } = useJobLists();
  const [params, setParams] = useSearchParams();
  const get = (k: string) => params.get(k) ?? "";
  const q = get("q"), page = Math.max(1, Number(get("page")) || 1);
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  const set = (k: string, v: string) => setParams((prev) => { const n = new URLSearchParams(prev); v ? n.set(k, v) : n.delete(k); if (k !== "page") n.delete("page"); return n; });
  const reset = () => setParams((prev) => { const n = new URLSearchParams(); if (prev.get("lang")) n.set("lang", prev.get("lang")!); return n; });
  const active = FILTERS.filter((k) => get(k)).length;
  const res = useQuery({
    queryKey: ["jobs", edition, access.admin, access.employers.length, q, ...FILTERS.map(get), page], enabled: open, placeholderData: (p) => p,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("job_search", { _edition: edition, _q: q || undefined, _location: get("location") || undefined, _category: get("category") || undefined, _level: get("level") || undefined,
        _type: get("type") || undefined, _arrangement: get("arrangement") || undefined, _limit: JOBS_PAGE_SIZE, _offset: (page - 1) * JOBS_PAGE_SIZE });
      if (error) throw error;
      return data as unknown as JobSearchResult;
    },
  });
  if (loading) return <JobsShell lang={lang}><p role="status" className="py-20 text-center">{t("Loading jobs…", "Φόρτωση θέσεων…")}</p></JobsShell>;
  if (!open) return <><SEOHead title="Page not found" robots="noindex" /><NotFound /></>;

  const labels = (m: Record<string, { en: string; el: string }>) => Object.entries(m).map(([k, v]) => [k, v[lang]] as [string, string]);
  const own = (r: { label_en: string; label_el: string; slug: string }) => [r.slug, lang === "el" ? r.label_el : r.label_en] as [string, string];
  const filters = (
    <>
      <Pick label={t("Location", "Τοποθεσία")} empty={t("All locations", "Όλες οι τοποθεσίες")} value={get("location")} onChange={(v) => set("location", v)} options={locations.filter((x) => x.edition === edition && x.active).map(own)} />
      <Pick label={t("Category", "Κατηγορία")} empty={t("All categories", "Όλες οι κατηγορίες")} value={get("category")} onChange={(v) => set("category", v)} options={categories.filter((c) => c.active).map(own)} />
      <Pick label={t("Experience level", "Επίπεδο εμπειρίας")} empty={t("All levels", "Όλα τα επίπεδα")} value={get("level")} onChange={(v) => set("level", v)} options={labels(LEVELS)} />
      <Pick label={t("Employment type", "Τύπος απασχόλησης")} empty={t("All types", "Όλοι οι τύποι")} value={get("type")} onChange={(v) => set("type", v)} options={labels(TYPES)} />
      <Pick label={t("Work arrangement", "Τρόπος εργασίας")} empty={t("All arrangements", "Όλοι οι τρόποι")} value={get("arrangement")} onChange={(v) => set("arrangement", v)} options={labels(ARRANGEMENTS)} />
    </>
  );
  const d = res.data, pages = Math.max(1, Math.ceil((d?.plain_total ?? 0) / JOBS_PAGE_SIZE));
  const other: JobEdition = edition === "cy" ? "gr" : "cy";
  return (
    <JobsShell lang={lang} preview={!launched}>
      <SEOHead title={HEADLINE[edition][lang]} path={jobsAppPath(edition)} robots={launched ? undefined : "noindex"}
        description={t(`Finance, compliance, risk, fintech and technology vacancies in ${EDITION_NAME[edition].en}, reviewed by BusinessHub editors.`, `Θέσεις σε χρηματοοικονομικά, συμμόρφωση, διαχείριση κινδύνου, fintech και τεχνολογία ${edition === "cy" ? "στην Κύπρο" : "στην Ελλάδα"}, με έλεγχο από τη σύνταξη του BusinessHub.`)} />
      <header className="border-b-4 border-double border-foreground pb-5 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav aria-label={t("Country", "Χώρα")} className="flex gap-4 mb-3">{JOB_EDITIONS.map((e) => <JobLink key={e} to={`${jobsHref(e)}${get("lang") ? `?lang=${get("lang")}` : ""}`} className={e === edition ? "font-bold border-b-2 border-foreground" : "text-muted-foreground hover:text-foreground"}>{EDITION_NAME[e][lang]}</JobLink>)}</nav>
          <h1 className="font-serif text-4xl md:text-5xl font-bold">{HEADLINE[edition][lang]}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{t("Accounting, finance, AML, compliance, risk, fintech and technology roles.", "Λογιστική, χρηματοοικονομικά, AML, συμμόρφωση, διαχείριση κινδύνου, fintech και τεχνολογία.")}</p>
        </div>
        <Button asChild size="lg"><JobLink to={employerHref(edition, lang)}>{t("Post a job", "Δημοσιεύστε αγγελία")}</JobLink></Button>
      </header>
      <form role="search" className="flex gap-2 mb-3" onSubmit={(e) => { e.preventDefault(); set("q", text.trim()); }}>
        <Input aria-label={t("Search jobs", "Αναζήτηση θέσεων")} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Job title, company or keyword", "Τίτλος, εταιρεία ή λέξη-κλειδί")} maxLength={100} />
        <Button type="submit"><Search className="h-4 w-4 sm:mr-2" /><span className="sr-only sm:not-sr-only">{t("Search", "Αναζήτηση")}</span></Button>
        <Sheet>
          <SheetTrigger asChild><Button type="button" variant="outline" className="md:hidden"><SlidersHorizontal className="h-4 w-4 mr-2" />{t("Filters", "Φίλτρα")}{active ? ` (${active})` : ""}</Button></SheetTrigger>
          <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto"><SheetHeader><SheetTitle>{t("Filters", "Φίλτρα")}</SheetTitle><SheetDescription>{t("Results update as you choose.", "Τα αποτελέσματα ενημερώνονται με κάθε επιλογή.")}</SheetDescription></SheetHeader><div className="grid gap-3 mt-4 pb-16">{filters}</div></SheetContent>
        </Sheet>
      </form>
      <div className="hidden md:grid grid-cols-5 gap-2 mb-6">{filters}</div>
      {res.isError ? <p role="alert" className="py-10">{t("Jobs could not load.", "Οι θέσεις δεν φορτώθηκαν.")} <Button variant="link" onClick={() => res.refetch()}>{t("Try again", "Δοκιμάστε ξανά")}</Button></p> : !d ? <p role="status" className="py-10">{t("Loading jobs…", "Φόρτωση θέσεων…")}</p> : d.total === 0 ? (
        <div className="border border-dashed border-border p-10 text-center space-y-4" data-testid="jobs-empty">
          <p className="font-serif text-xl">{q || active ? t("No jobs match your search.", "Καμία θέση δεν ταιριάζει με την αναζήτησή σας.") : t("No open jobs here yet.", "Δεν υπάρχουν ακόμη ανοικτές θέσεις.")}</p>
          <div className="flex flex-wrap justify-center gap-3">{(q || active > 0) && <Button onClick={reset}>{t("Reset filters", "Καθαρισμός φίλτρων")}</Button>}<Button asChild variant="outline"><JobLink to={jobsHref(other)}>{HEADLINE[other][lang]}</JobLink></Button></div>
        </div>
      ) : (
        <>
          <p role="status" className="text-sm text-muted-foreground mb-4">{t(`${d.total} open ${d.total === 1 ? "job" : "jobs"}, newest first`, `${d.total} ${d.total === 1 ? "ανοικτή θέση" : "ανοικτές θέσεις"}, οι νεότερες πρώτα`)}</p>
          {page === 1 && d.featured.length > 0 && <section aria-labelledby="jobs-featured" className="border-2 border-foreground px-5 pt-4 mb-8"><h2 id="jobs-featured" className="text-xs font-bold uppercase tracking-widest">{t("Featured jobs", "Προβεβλημένες θέσεις")}</h2><div className="divide-y divide-border">{d.featured.map((j) => <JobCard key={j.slug} job={j} lang={lang} />)}</div></section>}
          <div className="divide-y divide-border border-y border-border">{d.jobs.map((j) => <JobCard key={j.slug} job={j} lang={lang} />)}</div>
          {pages > 1 && <nav aria-label={t("Pages", "Σελίδες")} className="flex items-center justify-center gap-4 mt-6"><Button variant="outline" disabled={page <= 1} onClick={() => set("page", String(page - 1))}>{t("Previous", "Προηγούμενη")}</Button><span className="text-sm">{page} / {pages}</span><Button variant="outline" disabled={page >= pages} onClick={() => set("page", String(page + 1))}>{t("Next", "Επόμενη")}</Button></nav>}
        </>
      )}
    </JobsShell>
  );
}
