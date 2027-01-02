import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { HEADLINE, jobsHref, type JobEdition, type JobSearchResult, type Lang } from "@/lib/jobs";
import { useJobAccess, useJobEditions } from "@/hooks/useJobs";
import { JobCard, JobLink } from "./JobCard";

/** Up to four live vacancies of one country. Editors switch it on per homepage, or place it beside an article. */
export function LatestJobs({ edition, lang, placed }: { edition: JobEdition; lang: Lang; placed?: boolean }) {
  const { data: editions } = useJobEditions(), { access, user } = useJobAccess();
  const e = editions?.[edition];
  const show = !!e && (placed || e.latest_block_enabled) && (e.public_enabled || access.admin || access.employers.length > 0);
  const { data } = useQuery({ queryKey: ["jobs-latest", edition, user?.id], enabled: show, queryFn: async () => {
    const { data, error } = await supabase.rpc("job_search", { _edition: edition, _limit: 4 });
    if (error) throw error;
    return data as unknown as JobSearchResult;
  } });
  const jobs = data ? [...data.featured, ...data.jobs].slice(0, 4) : [];
  if (!show || !jobs.length) return null;
  return (
    <section data-testid="latest-jobs" aria-label={HEADLINE[edition][lang]} className="container mx-auto px-4 my-10">
      <div className="flex items-baseline justify-between gap-4 border-b-2 border-foreground pb-1">
        <h2 className="font-serif text-2xl font-bold">{lang === "el" ? "Νέες θέσεις εργασίας" : "Latest jobs"}</h2>
        <JobLink to={jobsHref(edition)} className="text-sm font-semibold underline">{lang === "el" ? "Όλες οι θέσεις" : "All jobs"}</JobLink>
      </div>
      {!e?.public_enabled && <p className="text-xs text-muted-foreground mt-2">{lang === "el" ? "Προεπισκόπηση: δεν εμφανίζεται δημόσια." : "Preview: not shown publicly."}</p>}
      <div className={`divide-y divide-border ${placed ? "" : "md:grid md:grid-cols-2 md:gap-x-10"}`}>{jobs.map((j) => <JobCard key={j.slug} job={j} lang={lang} />)}</div>
    </section>
  );
}

/** Block beside one story, when an editor placed it there. */
export function ArticleJobs({ articleId, lang }: { articleId: string; lang: Lang }) {
  const { data } = useQuery({ queryKey: ["article-jobs", articleId], queryFn: async () => (await supabase.from("job_article_blocks").select("edition").eq("article_id", articleId).maybeSingle()).data });
  return data ? <LatestJobs edition={data.edition as JobEdition} lang={lang} placed /> : null;
}

/** Open vacancies on a company's directory profile. */
export function CompanyJobs({ companyId, lang = "en" }: { companyId: string; lang?: Lang }) {
  const { user } = useJobAccess();
  const { data: jobs = [] } = useQuery({ queryKey: ["company-jobs", companyId, user?.id], queryFn: async () => {
    const r = await Promise.all((["cy", "gr"] as const).map((e) => supabase.rpc("job_search", { _edition: e, _company: companyId, _limit: 20 })));
    return r.flatMap(({ data }) => { const d = data as unknown as JobSearchResult | null; return d ? [...d.featured, ...d.jobs] : []; });
  } });
  if (!jobs.length) return null;
  return <section className="mb-8" data-testid="company-jobs"><h2 className="font-serif font-bold text-foreground mb-2">{lang === "el" ? "Ανοικτές θέσεις" : "Open jobs"}</h2><div className="divide-y divide-border border-y border-border">{jobs.map((j) => <JobCard key={j.slug} job={j} lang={lang} />)}</div></section>;
}
