import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { ARRANGEMENTS, EDITION_NAME, LEVELS, TYPES, jobDate, jobLanguages, localizeJob, salaryText, type JobDetail, type Lang } from "@/lib/jobs";
import { logoUrl, useJobLists } from "@/hooks/useJobs";

/** Employer text: plain formatting only. Raw HTML and pictures are never rendered. */
const Text = ({ children }: { children: string }) => (
  <div className="prose prose-sm md:prose-base max-w-none break-words dark:prose-invert">
    <ReactMarkdown disallowedElements={["img", "h1", "h2"]} unwrapDisallowed components={{ a: ({ href, children: c }) => <a href={href} target="_blank" rel="nofollow noopener noreferrer">{c}</a> }}>{children}</ReactMarkdown>
  </div>
);

/** The vacancy as candidates read it; the same view is used for previews before publication. */
export function JobBody({ job: given, lang, action }: { job: Omit<JobDetail, "slug" | "public" | "status">; lang: Lang; action: React.ReactNode }) {
  const { categoryName, placeName } = useJobLists();
  const job = localizeJob(given, lang);
  const t = (en: string, el: string) => (lang === "el" ? el : en);
  const logo = logoUrl(job.logo_path), salary = salaryText(job, lang);
  const [description, applicationInstructions] = job.description.split(/\n\n### (?:How to apply|Πώς να υποβάλετε αίτηση)\n/);
  const facts: [string, string | null][] = [
    [t("Location", "Τοποθεσία"), placeName(job, lang)], [t("Work arrangement", "Τρόπος εργασίας"), ARRANGEMENTS[job.work_arrangement]?.[lang]],
    [t("Candidates based in", "Υποψήφιοι από"), job.work_arrangement === "remote" ? job.remote_eligibility : null],
    [t("Employment type", "Τύπος απασχόλησης"), TYPES[job.employment_type]?.[lang]], [t("Experience", "Εμπειρία"), LEVELS[job.experience_level]?.[lang]],
    [t("Category", "Κατηγορία"), categoryName(job.category, lang)], [t("Salary", "Μισθός"), salary],
    [t("Apply by", "Προθεσμία αίτησης"), job.deadline ? jobDate(job.deadline, job.edition, lang) : null],
    [t("Published", "Δημοσιεύθηκε"), jobDate(job.published_at, job.edition, lang) || null], [t("Listing language", "Γλώσσα αγγελίας"), jobLanguages(job, lang)],
  ];
  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-8">
      <div className="min-w-0">
        <header className="border-b-4 border-double border-foreground pb-5 mb-6 flex gap-4 items-start">
          {logo && <img src={logo} alt={`${job.company} logo`} className="h-16 w-16 object-contain border border-border bg-background p-1" />}
          <div className="min-w-0">
            <h1 lang={job.language} className="font-serif text-3xl md:text-4xl font-bold break-words">{job.title}</h1>
            <p className="text-lg mt-1">{job.company} · {EDITION_NAME[job.edition][lang]}</p>
            <div className="mt-4">{action}</div>
            <div className="flex gap-2 mt-2">{job.featured && <Badge variant="secondary">{t("Featured", "Προβεβλημένη")}</Badge>}{job.is_test && <Badge variant="destructive">{t("Test vacancy", "Δοκιμαστική αγγελία")}</Badge>}</div>
          </div>
        </header>
        <div lang={job.language} className="space-y-8">
          {([[t("About the job", "Η θέση"), description], [t("Responsibilities", "Αρμοδιότητες"), job.responsibilities], [t("Requirements", "Απαιτούμενα προσόντα"), job.requirements], [t("Benefits", "Παροχές"), job.benefits]] as const)
            .filter(([, v]) => v).map(([h, v]) => <section key={h}><h2 lang={lang} className="font-serif text-xl font-bold mb-2">{h}</h2><Text>{v!}</Text></section>)}
          {applicationInstructions && <section><h2 className="font-serif text-xl font-bold mb-2">{t("How to apply", "Πώς να υποβάλετε αίτηση")}</h2><Text>{applicationInstructions}</Text></section>}
        </div>
        <div className="mt-8">{action}</div>
      </div>
      <aside className="lg:sticky lg:top-24 self-start border border-border p-5 bg-card space-y-5">
        <dl className="text-sm space-y-3">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium break-words">{v}</dd></div>)}</dl>
        {(job.company_slug || job.company_website) && <div className="border-t border-border pt-4 text-sm space-y-2">
          <p className="font-semibold">{t("About the company", "Η εταιρεία")}</p>
          {job.company_slug && <Link className="block underline" to={`/directory/company/${job.company_slug}`}>{t("BusinessHub company profile", "Εταιρικό προφίλ στο BusinessHub")}</Link>}
          {job.company_website && <a className="block underline" href={job.company_website} target="_blank" rel="nofollow noopener noreferrer">{t("Company website", "Ιστότοπος εταιρείας")}</a>}
        </div>}
      </aside>
    </div>
  );
}
