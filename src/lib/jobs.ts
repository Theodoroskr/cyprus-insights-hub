import { CY_HOST, SITE_HOST, grHref, onGrHost } from "@/lib/edition";

/** BusinessHub Jobs: wording and rules shared by the public, employer and editor screens. The database enforces every rule here. */
export type JobEdition = "cy" | "gr";
export type Lang = "en" | "el";
export const JOB_EDITIONS: JobEdition[] = ["cy", "gr"];
export const JOBS_PAGE_SIZE = 20;
/** Cyprus and Greece share the same clock. */
export const JOB_TZ: Record<JobEdition, string> = { cy: "Europe/Nicosia", gr: "Europe/Athens" };

export interface JobCardData {
  slug: string; edition: JobEdition; title: string; summary?: string | null; title_tr?: string | null; summary_tr?: string | null; language: Lang; company: string; company_slug: string | null; logo_path: string | null;
  category: string; location: string; location_other: string | null; work_arrangement: string; remote_eligibility: string | null;
  employment_type: string; experience_level: string; salary_min: number | null; salary_max: number | null; salary_currency: string | null; salary_period: string | null;
  published_at: string | null; deadline: string | null; featured: boolean; is_test: boolean;
}
export interface JobDetail extends JobCardData {
  status: string; description: string; responsibilities: string; requirements: string; benefits: string | null;
  expires_at: string | null; company_website: string | null; apply_host: string | null; apply_url?: string | null; public: boolean;
  description_tr?: string | null; responsibilities_tr?: string | null; requirements_tr?: string | null; benefits_tr?: string | null;
}
export interface JobSearchResult { total: number; plain_total: number; featured: JobCardData[]; jobs: JobCardData[] }

type L = Record<Lang, string>;
const l = (en: string, el: string): L => ({ en, el });

export const EDITION_NAME: Record<JobEdition, L> = { cy: l("Cyprus", "Κύπρος"), gr: l("Greece", "Ελλάδα") };
export const HEADLINE: Record<JobEdition, L> = { cy: l("Jobs in Cyprus", "Θέσεις εργασίας στην Κύπρο"), gr: l("Jobs in Greece", "Θέσεις εργασίας στην Ελλάδα") };
export const ARRANGEMENTS: Record<string, L> = { onsite: l("On-site", "Με φυσική παρουσία"), hybrid: l("Hybrid", "Υβριδική"), remote: l("Remote", "Εξ αποστάσεως") };
export const TYPES: Record<string, L> = {
  full_time: l("Full-time", "Πλήρης απασχόληση"), part_time: l("Part-time", "Μερική απασχόληση"), contract: l("Contract", "Σύμβαση έργου"),
  temporary: l("Temporary", "Προσωρινή"), internship: l("Internship", "Πρακτική άσκηση"),
};
export const LEVELS: Record<string, L> = { entry: l("Entry level", "Αρχικό επίπεδο"), mid: l("Mid level", "Μεσαίο επίπεδο"), senior: l("Senior", "Ανώτερο επίπεδο"), lead: l("Lead / management", "Διοικητική θέση") };
export const PERIODS: Record<string, L> = { hour: l("per hour", "ανά ώρα"), day: l("per day", "ανά ημέρα"), month: l("per month", "ανά μήνα"), year: l("per year", "ανά έτος") };
export const LANGUAGES: Record<Lang, L> = { en: l("English", "Αγγλικά"), el: l("Greek", "Ελληνικά") };
export const STATUS: Record<string, L> = {
  draft: l("Draft", "Πρόχειρο"), pending_review: l("Pending review", "Σε έλεγχο"), changes_requested: l("Changes requested", "Ζητήθηκαν αλλαγές"), approved: l("Approved", "Εγκρίθηκε"),
  published: l("Published", "Δημοσιευμένη"), closed: l("Closed", "Έκλεισε"), expired: l("Expired", "Έληξε"), rejected: l("Rejected", "Απορρίφθηκε"),
};

/** What happens next and who acts, in words for both the employer and the editor. */
export function nextStep(status: string, revision: string | null | undefined, lang: Lang): string {
  const key = status === "published" && revision ? `edit_${revision}` : status;
  const t: Record<string, L> = {
    draft: l("Employer: finish the details and submit.", "Εργοδότης: συμπληρώστε τα στοιχεία και υποβάλετε."),
    pending_review: l("BusinessHub: an editor is reviewing it.", "BusinessHub: ελέγχεται από τη σύνταξη."),
    changes_requested: l("Employer: make the requested changes and resubmit.", "Εργοδότης: κάντε τις αλλαγές που ζητήθηκαν και υποβάλετε ξανά."),
    approved: l("BusinessHub: approved, waiting to be published.", "BusinessHub: εγκρίθηκε, αναμένεται η δημοσίευση."),
    published: l("Live. No action needed.", "Δημοσιευμένη. Δεν απαιτείται ενέργεια."),
    edit_draft: l("Live. Employer: submit your edit for review.", "Δημοσιευμένη. Εργοδότης: υποβάλετε την αλλαγή για έλεγχο."),
    edit_pending_review: l("Live with the approved text. BusinessHub: an editor is reviewing the edit.", "Δημοσιευμένη με το εγκεκριμένο κείμενο. BusinessHub: η αλλαγή ελέγχεται."),
    edit_changes_requested: l("Live with the approved text. Employer: correct the edit and resubmit.", "Δημοσιευμένη με το εγκεκριμένο κείμενο. Εργοδότης: διορθώστε την αλλαγή και υποβάλετε ξανά."),
    closed: l("Closed. Copy it to advertise again.", "Έκλεισε. Αντιγράψτε την για νέα δημοσίευση."),
    expired: l("Expired. Copy it to advertise again.", "Έληξε. Αντιγράψτε την για νέα δημοσίευση."),
    rejected: l("Not accepted. The listing credit was returned.", "Δεν έγινε δεκτή. Η πίστωση επιστράφηκε."),
  };
  return t[key]?.[lang] ?? "";
}

/** Fields that can carry a second language, stored beside the original as `<field>_tr`. */
export const TEXT_FIELDS = ["title", "summary", "description", "responsibilities", "requirements", "benefits"] as const;
export const otherLang = (lang: Lang): Lang => (lang === "el" ? "en" : "el");
/** The vacancy in the reader's language when the employer gave both; otherwise its one original language. */
export function localizeJob<T extends { language: string; title_tr?: string | null }>(j: T, lang: Lang): T {
  if (!j.title_tr || j.language === lang) return j;
  const row = j as Record<string, unknown>;
  return { ...j, language: lang, ...Object.fromEntries(TEXT_FIELDS.filter((k) => k in row || `${k}_tr` in row).map((k) => [k, row[`${k}_tr`]])) };
}
export const jobLanguages = (j: { language: Lang; title_tr?: string | null }, lang: Lang) =>
  j.title_tr ? `${LANGUAGES.en[lang]}, ${LANGUAGES.el[lang]}` : LANGUAGES[j.language]?.[lang];

/** Standard listings an employer can still use in one country; the database applies the same rule when publishing. */
export const openCredits = (credits: { employer_id: string; edition: string; featured: boolean; expires_at: string | null; id: string; quantity: number }[], jobs: { credit_id: string | null }[], employer: string, e: JobEdition, now = new Date()) =>
  credits.filter((c) => c.employer_id === employer && c.edition === e && !c.featured && (!c.expires_at || new Date(c.expires_at) > now))
    .reduce((n, c) => n + Math.max(0, c.quantity - jobs.filter((j) => j.credit_id === c.id).length), 0);

/** What an editor has to act on: submitted vacancies and edits, approved ones, and drafts the editors entered themselves. */
export const waitsForEditor = (j: { status: string; expires_at: string | null; revision_status: string | null; staff_entered: boolean }) => {
  const st = jobState(j);
  return st === "pending_review" || st === "approved" || (st === "draft" && j.staff_entered) || (st === "published" && j.revision_status === "pending_review");
};

/** A live vacancy whose end has passed counts as expired even before the daily job records it. */
export const jobState = (j: { status: string; expires_at: string | null }, now = new Date()) =>
  j.status === "published" && j.expires_at && new Date(j.expires_at) <= now ? "expired" : j.status;

// ---------- addresses ----------
const appPath = (e: JobEdition, slug?: string) => `${e === "gr" ? "/greece/jobs" : "/jobs"}${slug ? `/${slug}` : ""}`;
export const jobsAppPath = appPath;
/** Link as written on the current host. */
export function jobsHref(e: JobEdition, slug?: string, gr: boolean = onGrHost()): string {
  const p = appPath(e, slug);
  return e === "gr" ? grHref(p, gr) : gr ? `${CY_HOST}${p}` : p;
}
/** Employer screens live on the main site; the reading language travels with the link. */
export const employerHref = (e: JobEdition, lang: Lang, gr: boolean = onGrHost()) => `${gr ? CY_HOST : ""}/jobs/employer?new=${e}&lang=${lang}`;
export const jobPublicUrl = (e: JobEdition, slug: string) => `${SITE_HOST}${appPath(e, slug)}`;

// ---------- form ----------
export const JOB_FIELDS = ["language", "title", "summary", "category", "location", "location_other", "work_arrangement", "remote_eligibility", "employment_type", "experience_level", "description", "responsibilities",
  "requirements", "benefits", "apply_url", "salary_min", "salary_max", "salary_currency", "salary_period", "deadline", "logo_path",
  "title_tr", "summary_tr", "description_tr", "responsibilities_tr", "requirements_tr", "benefits_tr"] as const;
export type JobField = (typeof JOB_FIELDS)[number];
export type JobForm = Record<JobField, string>;
export const emptyJob = (language: Lang): JobForm => ({ ...(Object.fromEntries(JOB_FIELDS.map((k) => [k, ""])) as JobForm), language, salary_currency: "EUR", salary_period: "month" });
export const toForm = (row: Record<string, unknown>): JobForm => {
  const f = Object.fromEntries(JOB_FIELDS.map((k) => [k, row[k] == null ? "" : String(row[k])])) as JobForm;
  return { ...f, salary_currency: f.salary_currency || "EUR", salary_period: f.salary_period || "month" };
};

const HTTPS = /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}(:443)?([/?#][^\s<>"]*)?$/i;
/** Only one recipient and one subject; no hidden recipients or email-header injection. */
export function jobApplicationEmail(url: string | null | undefined): { email: string; subject: string; url: string } | null {
  if (!url || url.length > 1000 || !/^mailto:[a-z0-9._+%-]+@[a-z0-9-]+(\.[a-z0-9-]+)+\?subject=([a-z0-9._~-]|%[0-9a-f]{2})+$/i.test(url) || /%(0a|0d|00)/i.test(url)) return null;
  try {
    const [email, encoded] = url.slice(7).split("?subject=");
    return { email, subject: decodeURIComponent(encoded), url };
  } catch { return null; }
}
export const validJobApplication = (url: string) => url.length <= 1000 && (HTTPS.test(url) || !!jobApplicationEmail(url));

export const todayIn = (e: JobEdition, now = new Date()) => now.toLocaleDateString("en-CA", { timeZone: JOB_TZ[e] });

/** Mirrors job_problems() in the database: the details that still stop a vacancy from being submitted. */
export function jobProblems(e: JobEdition, f: JobForm, contact: string, now = new Date()): string[] {
  const r: string[] = [], len = (s: string) => s.trim().length, out = (s: string, a: number, b: number) => len(s) < a || len(s) > b;
  if (out(f.title, 3, 120)) r.push("title");
  if (!f.category) r.push("category");
  if (f.location === "other" && out(f.location_other, 2, 80)) r.push("location");
  if (f.work_arrangement && !ARRANGEMENTS[f.work_arrangement]) r.push("work_arrangement");
  if (f.work_arrangement === "remote" && out(f.remote_eligibility, 2, 160)) r.push("remote_eligibility");
  if (f.employment_type && !TYPES[f.employment_type]) r.push("employment_type");
  if (f.experience_level && !LEVELS[f.experience_level]) r.push("experience_level");
  if (out(f.description, 50, 8000)) r.push("description");
  if (out(f.responsibilities, 10, 6000)) r.push("responsibilities");
  if (out(f.requirements, 10, 6000)) r.push("requirements");
  if (len(f.summary) > 500) r.push("summary");
  if (len(f.benefits) > 4000) r.push("benefits");
  if (TEXT_FIELDS.some((k) => f[`${k}_tr`].trim()) && (out(f.title_tr, 3, 120) || out(f.description_tr, 50, 8000) || out(f.responsibilities_tr, 10, 6000) || out(f.requirements_tr, 10, 6000)
    || len(f.summary_tr) > 500 || len(f.benefits_tr) > 4000 || !len(f.summary) !== !len(f.summary_tr) || !len(f.benefits) !== !len(f.benefits_tr))) r.push("translation");
  if (!validJobApplication(f.apply_url.trim())) r.push("apply_url");
  const lo = f.salary_min === "" ? null : Number(f.salary_min), hi = f.salary_max === "" ? null : Number(f.salary_max);
  if ([lo, hi].some((n) => n !== null && !(n >= 0)) || (lo !== null && hi !== null && lo > hi)) r.push("salary");
  if (f.deadline) {
    const today = todayIn(e, now), max = new Date(`${today}T12:00:00Z`); max.setUTCDate(max.getUTCDate() + 366);
    if (f.deadline < today || f.deadline > max.toISOString().slice(0, 10)) r.push("deadline");
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact.trim())) r.push("contact");
  return r;
}

export const PROBLEM: Record<string, L> = {
  translation: l("Finish the second language: every part filled in above needs its translation, or clear it completely.", "Ολοκληρώστε τη δεύτερη γλώσσα: κάθε συμπληρωμένο πεδίο χρειάζεται μετάφραση, διαφορετικά αφήστε την εντελώς κενή."),
  summary: l("Keep the card summary within 500 characters.", "Η σύνοψη πρέπει να έχει έως 500 χαρακτήρες."),
  title: l("Enter a job title (3–120 characters).", "Συμπληρώστε τίτλο θέσης (3–120 χαρακτήρες)."), language: l("Choose the listing language.", "Επιλέξτε γλώσσα αγγελίας."),
  category: l("Choose a category.", "Επιλέξτε κατηγορία."), location: l("Choose a location, or name it under “Other location”.", "Επιλέξτε τοποθεσία ή γράψτε την στην «Άλλη τοποθεσία»."),
  work_arrangement: l("Choose the work arrangement.", "Επιλέξτε τρόπο εργασίας."), remote_eligibility: l("Say where remote candidates can be based.", "Αναφέρετε πού μπορούν να βρίσκονται οι υποψήφιοι."),
  employment_type: l("Choose the employment type.", "Επιλέξτε τύπο απασχόλησης."), experience_level: l("Choose the experience level.", "Επιλέξτε επίπεδο εμπειρίας."),
  description: l("Describe the job in at least 50 characters.", "Περιγράψτε τη θέση με τουλάχιστον 50 χαρακτήρες."), responsibilities: l("Add the main responsibilities.", "Προσθέστε τις βασικές αρμοδιότητες."),
  requirements: l("Add the requirements.", "Προσθέστε τα απαιτούμενα προσόντα."), benefits: l("Shorten the benefits.", "Συντομεύστε τις παροχές."),
  apply_url: l("Enter a valid https:// address or a mailto: email link with a subject.", "Συμπληρώστε διεύθυνση https:// ή σύνδεσμο email mailto: με θέμα."),
  salary: l("Check the salary range: the minimum cannot be above the maximum.", "Ελέγξτε το εύρος μισθού: το ελάχιστο δεν μπορεί να υπερβαίνει το μέγιστο."),
  deadline: l("Choose a deadline from today up to one year ahead.", "Επιλέξτε προθεσμία από σήμερα έως ένα έτος."), logo: l("Upload the logo again.", "Ανεβάστε ξανά το λογότυπο."),
  contact: l("Enter a private contact email.", "Συμπληρώστε ιδιωτικό email επικοινωνίας."),
};

/** Words for an error raised by the database. */
export function jobError(message: string, lang: Lang): string {
  const m = /PROBLEMS:([a-z_,]+)/.exec(message);
  if (m) return m[1].split(",").map((k) => PROBLEM[k]?.[lang] ?? k).join(" ");
  if (/NO_CREDIT/.test(message)) return lang === "el" ? "Δεν υπάρχει διαθέσιμη πίστωση αγγελίας για αυτή τη χώρα. Ζητήστε δοκιμαστική αγγελία από το info@businesshub.cy." : "No listing credit is available for this country. Ask info@businesshub.cy for a pilot listing.";
  return message;
}

// ---------- display ----------
export const jobDate = (iso: string | null, e: JobEdition, lang: Lang) =>
  iso ? new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: JOB_TZ[e] }) : "";

export function salaryText(j: Pick<JobCardData, "salary_min" | "salary_max" | "salary_currency" | "salary_period">, lang: Lang): string | null {
  if (j.salary_min == null && j.salary_max == null) return null;
  const n = (v: number) => new Intl.NumberFormat(lang === "el" ? "el-GR" : "en-GB", { style: "currency", currency: j.salary_currency ?? "EUR", maximumFractionDigits: v % 1 ? 2 : 0 }).format(v);
  const range = j.salary_min != null && j.salary_max != null ? (Number(j.salary_min) === Number(j.salary_max) ? n(Number(j.salary_min)) : `${n(Number(j.salary_min))} – ${n(Number(j.salary_max))}`)
    : j.salary_min != null ? `${lang === "el" ? "Από" : "From"} ${n(Number(j.salary_min))}` : `${lang === "el" ? "Έως" : "Up to"} ${n(Number(j.salary_max))}`;
  return `${range} ${PERIODS[j.salary_period ?? "month"]?.[lang] ?? ""}`.trim();
}

/** Copy-ready weekly brief: live vacancies of one country first published in the last seven days. */
export function weeklyBrief(edition: JobEdition, jobs: { slug: string; edition: string; title: string; company: string; place: string; status: string; published_at: string | null; expires_at: string | null }[], now = new Date()): string {
  const from = new Date(now.getTime() - 7 * 86_400_000);
  const rows = jobs.filter((j) => j.edition === edition && jobState(j, now) === "published" && j.published_at && new Date(j.published_at) >= from && new Date(j.published_at) <= now)
    .sort((a, b) => (b.published_at! > a.published_at! ? 1 : -1));
  const title = edition === "gr" ? "Θέσεις εργασίας στην Ελλάδα" : "Cyprus Jobs Brief";
  const date = now.toLocaleDateString(edition === "gr" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: JOB_TZ[edition] });
  const body = rows.length ? rows.map((j, i) => `${i + 1}. ${j.title}\n${j.company} · ${j.place}\n${jobPublicUrl(edition, j.slug)}`).join("\n\n")
    : edition === "gr" ? "Δεν δημοσιεύθηκαν νέες θέσεις τις τελευταίες επτά ημέρες." : "No new vacancies in the last seven days.";
  return `${title}\n${date}\n\n${body}`;
}

/** Google's JobPosting data for a live, public vacancy; only details the employer supplied. */
export function jobPostingJsonLd(j: JobDetail, place: string, logo: string | null): Record<string, unknown> | undefined {
  if (!j.public || j.status !== "published") return undefined;
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = [j.description, j.responsibilities, j.requirements, j.benefits].filter(Boolean).map((t) => t!.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("")).join("");
  const type: Record<string, string> = { full_time: "FULL_TIME", part_time: "PART_TIME", contract: "CONTRACTOR", temporary: "TEMPORARY", internship: "INTERN" };
  const unit: Record<string, string> = { hour: "HOUR", day: "DAY", month: "MONTH", year: "YEAR" };
  return {
    "@context": "https://schema.org", "@type": "JobPosting", title: j.title, description: html, datePosted: j.published_at, validThrough: j.expires_at, employmentType: type[j.employment_type], directApply: false,
    hiringOrganization: { "@type": "Organization", name: j.company, ...(j.company_website ? { sameAs: j.company_website } : {}), ...(logo ? { logo } : {}) },
    ...(j.work_arrangement === "remote"
      ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "AdministrativeArea", name: j.remote_eligibility } }
      : { jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", ...(place ? { addressLocality: place } : {}), addressCountry: j.edition.toUpperCase() } } }),
    ...(j.salary_min != null || j.salary_max != null ? { baseSalary: { "@type": "MonetaryAmount", currency: j.salary_currency, value: { "@type": "QuantitativeValue", unitText: unit[j.salary_period ?? "month"],
      ...(j.salary_min != null ? { minValue: Number(j.salary_min) } : {}), ...(j.salary_max != null ? { maxValue: Number(j.salary_max) } : {}) } } } : {}),
  };
}
