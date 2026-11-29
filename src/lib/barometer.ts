export type Lang = "en" | "el";
export type Answer = { label_en: string; label_el: string; value: number };

export const BAROMETER_PATH = "/public-opinion-barometer";

export const T = {
  en: {
    title: "Business Hub Public Opinion Barometer",
    intro: "The Barometer explores what people in Cyprus say about the cost of living, housing and access to public services and benefits. Each survey explains who took part, how responses were collected and what the findings tell us.",
    pending: "Our first survey is underway. Results will appear here once they have been reviewed.",
    results: "Survey Results", method: "About this survey", archive: "Past Surveys",
    econ: "Explore Cyprus in Numbers",
    register: "Register free to read the full report", signin: "Already registered? Sign in", read: "Read the full report",
    responses: "Responses", fieldwork: "Fieldwork", recruited: "Recruitment source", collection: "Method", limits: "Limitations",
    credit: "Research by", base: "Base", full: "Full report", questions: "Question-by-question results", download: "Download report",
    econNote: "Official economic indicators come from CYSTAT and Eurostat, with source and reference period on each figure.",
  },
  el: {
    title: "Βαρόμετρο Κοινής Γνώμης του Business Hub",
    intro: "Το Βαρόμετρο καταγράφει τις απόψεις και τις εμπειρίες ανθρώπων στην Κύπρο σχετικά με το κόστος ζωής, τη στέγαση και την πρόσβαση σε δημόσιες υπηρεσίες και επιδόματα. Κάθε έρευνα παρουσιάζει ποιοι συμμετείχαν, πώς συλλέχθηκαν οι απαντήσεις και τι δείχνουν τα ευρήματα.",
    pending: "Η πρώτη μας έρευνα βρίσκεται σε εξέλιξη. Τα αποτελέσματα θα αναρτηθούν εδώ μετά την ολοκλήρωση του ελέγχου τους.",
    results: "Αποτελέσματα Ερευνών", method: "Ταυτότητα της έρευνας", archive: "Προηγούμενες Έρευνες",
    econ: "Δείτε την Κύπρο σε Δείκτες",
    register: "Δωρεάν εγγραφή για πρόσβαση στην πλήρη έκθεση", signin: "Έχετε ήδη λογαριασμό; Συνδεθείτε", read: "Διαβάστε την πλήρη έκθεση",
    responses: "Απαντήσεις", fieldwork: "Περίοδος έρευνας", recruited: "Πηγή συμμετεχόντων", collection: "Μέθοδος", limits: "Περιορισμοί",
    credit: "Έρευνα:", base: "Βάση", full: "Πλήρης έκθεση", questions: "Αποτελέσματα ανά ερώτηση", download: "Λήψη έκθεσης",
    econNote: "Οι επίσημοι οικονομικοί δείκτες προέρχονται από τη ΣΤΑΤΥΣ και τη Eurostat, με πηγή και περίοδο αναφοράς σε κάθε στοιχείο.",
  },
} as const;

export function fmtDate(d: string | null | undefined, lang: Lang): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** Fields required before a survey may be published (mirrors the database trigger). */
export const PUBLISH_REQUIRED = [
  "title_en", "title_el", "summary_en", "summary_el", "headline_en", "headline_el", "report_en", "report_el",
  "methodology_en", "methodology_el", "limitations_en", "limitations_el", "fieldwork_start", "fieldwork_end",
  "responses", "recruitment_source", "method_en", "method_el",
] as const;

export function missingForPublish(s: Record<string, unknown>, questions: { question_en: string; question_el: string; answers: unknown[]; is_public_chart: boolean }[]): string[] {
  const miss: string[] = PUBLISH_REQUIRED.filter((k) => s[k] == null || s[k] === "");
  if (!s.results_verified) miss.push("results_verified");
  const ok = questions.filter((q) => q.question_en && q.question_el && q.answers.length > 0);
  if (ok.length === 0) miss.push("questions");
  if (questions.filter((q) => q.is_public_chart).length !== 1) miss.push("one public chart");
  return miss;
}
