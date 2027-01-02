import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import NotFound from "@/pages/NotFound";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { JobsShell } from "@/components/jobs/JobsShell";
import { JobBody } from "@/components/jobs/JobBody";
import { JobEmailApplication } from "@/components/jobs/JobEmailApplication";
import { useJobAccess } from "@/hooks/useJobs";
import { useSiteLang } from "@/lib/siteLang";
import { EDITION_NAME, STATUS, jobApplicationEmail, jobState, type JobDetail, type JobEdition } from "@/lib/jobs";

/** How a saved vacancy (or a waiting edit) will look. Opens only for the employer's own people and editors. */
export default function JobPreviewPage() {
  const { id = "" } = useParams(), lang = useSiteLang(), { user, loading } = useJobAccess();
  const { data, isLoading } = useQuery({ queryKey: ["job-preview", id, user?.id], enabled: !!user && !loading, queryFn: async () => {
    const { data: j } = await supabase.from("job_postings").select("*, job_employers(name,website,directory_companies(slug))").eq("id", id).maybeSingle();
    return j;
  } });
  if (loading || isLoading) return <JobsShell lang={lang}><p role="status" className="py-20 text-center">…</p></JobsShell>;
  if (!data) return <><SEOHead title="Page not found" robots="noindex" /><NotFound /></>;
  const e = data.job_employers as unknown as { name: string; website: string | null; directory_companies: { slug: string } | null };
  const job = { ...data, ...((data.pending_revision as object) ?? {}), company: e.name, company_slug: e.directory_companies?.slug ?? null, company_website: e.website, apply_host: null } as unknown as JobDetail;
  return (
    <JobsShell lang={lang}>
      <SEOHead title="Vacancy preview" robots="noindex" />
      <p role="status" className="border-2 border-foreground p-3 mb-6 text-sm">{lang === "el" ? "Προεπισκόπηση για" : "Preview for"} {EDITION_NAME[data.edition as JobEdition][lang]} · {STATUS[jobState(data)][lang]}{data.pending_revision ? (lang === "el" ? " · με τις αλλαγές που δεν έχουν εγκριθεί" : " · showing changes that are not approved yet") : ""}</p>
      <JobBody job={job} lang={lang} action={jobApplicationEmail(job.apply_url) ? <JobEmailApplication url={job.apply_url!} lang={lang} /> : <Button className="w-full" disabled>{lang === "el" ? "Υποβολή αίτησης στον εργοδότη" : "Apply on employer site"}</Button>} />
    </JobsShell>
  );
}
