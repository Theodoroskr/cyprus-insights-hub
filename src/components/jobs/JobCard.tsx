import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { ARRANGEMENTS, TYPES, jobDate, jobLanguages, jobsHref, localizeJob, salaryText, type JobCardData, type Lang } from "@/lib/jobs";
import { logoUrl, useJobLists } from "@/hooks/useJobs";

export const JobLink = ({ to, className, children }: { to: string; className?: string; children: React.ReactNode }) =>
  /^https?:/.test(to) ? <a href={to} className={className}>{children}</a> : <Link to={to} className={className}>{children}</Link>;

/** One vacancy in a list: compact enough to scan, salary only when the employer gave one. */
export function JobCard({ job: given, lang }: { job: JobCardData; lang: Lang }) {
  const { placeName } = useJobLists(), job = localizeJob(given, lang);
  const logo = logoUrl(job.logo_path), salary = salaryText(job, lang);
  return (
    <article className="flex gap-4 py-4" data-testid="job-card">
      {logo && <img src={logo} alt="" loading="lazy" className="h-12 w-12 shrink-0 object-contain border border-border bg-background p-1" />}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 lang={job.language} className="font-serif text-lg font-bold leading-snug break-words"><JobLink to={jobsHref(job.edition, job.slug)} className="hover:underline">{job.title}</JobLink></h3>
          {job.featured && <Badge variant="secondary">{lang === "el" ? "Προβεβλημένη" : "Featured"}</Badge>}
          {job.is_test && <Badge variant="destructive">{lang === "el" ? "Δοκιμή" : "Test"}</Badge>}
        </div>
        <p className="text-sm font-medium">{job.company}</p>
        {job.summary && <p lang={job.language} className="text-sm mt-2">{job.summary}</p>}
        <p className="text-sm text-muted-foreground">
          {[placeName(job, lang), ARRANGEMENTS[job.work_arrangement]?.[lang], TYPES[job.employment_type]?.[lang]].filter(Boolean).join(" · ")}
        </p>
        {job.work_arrangement === "remote" && job.remote_eligibility && <p className="text-sm text-muted-foreground">{lang === "el" ? "Υποψήφιοι από:" : "Candidates based in:"} {job.remote_eligibility}</p>}
        {salary && <p className="text-sm font-semibold mt-1">{salary}</p>}
      </div>
      <div className="shrink-0 text-right text-xs text-muted-foreground"><p>{jobDate(job.published_at, job.edition, lang)}</p><p>{jobLanguages(job, lang)}</p></div>
    </article>
  );
}
