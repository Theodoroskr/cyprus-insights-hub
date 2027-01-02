import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import NotFound from "@/pages/NotFound";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { JobsShell } from "@/components/jobs/JobsShell";
import { JobBody } from "@/components/jobs/JobBody";
import { JobEmailApplication } from "@/components/jobs/JobEmailApplication";
import { JobLink } from "@/components/jobs/JobCard";
import { logoUrl, useJobAccess, useJobLists } from "@/hooks/useJobs";
import { trackJob } from "@/lib/jobTracking";
import { useSiteLang } from "@/lib/siteLang";
import { HEADLINE, jobApplicationEmail, jobPostingJsonLd, jobsAppPath, jobsHref, jobState, localizeJob, type JobDetail, type JobEdition } from "@/lib/jobs";

export default function JobPage({ edition }: { edition: JobEdition }) {
  const { slug = "" } = useParams(), lang = useSiteLang(), t = (en: string, el: string) => (lang === "el" ? el : en);
  const { user, loading } = useJobAccess(), { placeName, ready } = useJobLists(), qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const { data: found, isLoading, isError } = useQuery({ queryKey: ["job", edition, slug, user?.id], enabled: !loading, queryFn: async () => {
    const { data, error } = await supabase.rpc("job_public", { _edition: edition, _slug: slug });
    if (error) throw error;
    return data as unknown as JobDetail | null;
  } });
  const job = found && localizeJob(found, lang);
  const state = job ? jobState(job) : null;
  useEffect(() => { if (state === "published") trackJob(edition, slug, "view").catch(() => {}); }, [edition, slug, state]);
  if (loading || isLoading) return <JobsShell lang={lang}><p role="status" className="py-20 text-center">{t("Loading…", "Φόρτωση…")}</p></JobsShell>;
  if (isError) return <JobsShell lang={lang}><p role="alert" className="py-20 text-center">{t("This job could not load. Please try again.", "Η θέση δεν φορτώθηκε. Δοκιμάστε ξανά.")}</p></JobsShell>;
  if (!job) return <><SEOHead title="Page not found" robots="noindex" /><NotFound /></>;

  const apply = async () => {
    // Opened at once, inside the click, so browsers do not block it; the address arrives after the vacancy is re-checked.
    const tab = window.open("", "_blank");
    setBusy(true);
    try {
      const url = await trackJob(edition, slug, "apply_click");
      if (url && tab) { tab.opener = null; tab.location.replace(url); }
      else if (url) window.location.assign(url);
      else { tab?.close(); toast.error(t("This job no longer accepts applications.", "Η θέση δεν δέχεται πλέον αιτήσεις.")); qc.invalidateQueries({ queryKey: ["job", edition, slug] }); }
    } catch { tab?.close(); toast.error(t("The application page could not open. Please try again.", "Η σελίδα αίτησης δεν άνοιξε. Δοκιμάστε ξανά.")); }
    setBusy(false);
  };
  const all = <JobLink to={jobsHref(edition)} className="underline text-sm">{t("See open jobs", "Δείτε τις ανοικτές θέσεις")}</JobLink>;
  const description = job.description.replace(/[#*_>`[\]]/g, "").replace(/\s+/g, " ").slice(0, 155);
  return (
    <JobsShell lang={lang} preview={!job.public}>
      <SEOHead title={`${job.title} | ${job.company}`} description={description} path={jobsAppPath(edition, slug)} robots={job.public && state === "published" ? undefined : "noindex"}
        breadcrumbs={[{ name: HEADLINE[edition][lang], href: jobsAppPath(edition) }, { name: job.title, href: jobsAppPath(edition, slug) }]}
        jsonLd={ready && state === "published" ? jobPostingJsonLd(job, placeName(job, "en"), logoUrl(job.logo_path)) : undefined} />
      <p className="mb-4">{all}</p>
      <JobBody job={job} lang={lang} action={state === "published" ? (
        jobApplicationEmail(job.apply_url) ? <JobEmailApplication url={job.apply_url!} lang={lang} onClick={() => { trackJob(edition, slug, "apply_click").catch(() => {}); }} /> : <div className="space-y-2"><Button className="w-full h-auto min-h-11 whitespace-normal" size="lg" disabled={busy} onClick={apply}>{t("Apply on employer site", "Υποβολή αίτησης στον εργοδότη")}<ExternalLink className="h-4 w-4 ml-2 shrink-0" /></Button>
          {job.apply_host && <p className="text-xs text-muted-foreground text-center break-all">{t("Opens", "Ανοίγει το")} {job.apply_host}</p>}</div>
      ) : (
        <div role="status" className="border-2 border-foreground p-4 space-y-2"><p className="font-serif text-lg font-bold">{state === "closed" ? t("This vacancy is closed", "Η θέση έκλεισε") : t("This vacancy has expired", "Η αγγελία έληξε")}</p><p className="text-sm">{t("Applications are no longer accepted.", "Δεν γίνονται πλέον δεκτές αιτήσεις.")}</p>{all}</div>
      )} />
    </JobsShell>
  );
}
