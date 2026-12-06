import { Download, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

type Lang = "en" | "el";
const FILES = [
  { href: "/downloads/cyprus-aml-sanctions-checklist-2026.pdf", en: "Cyprus AML & Sanctions Checklist 2026", el: "Λίστα ελέγχου ΚΞΧ & κυρώσεων Κύπρου 2026", den: "7-step self-check for Cyprus businesses (PDF, 2 pages)", del: "Αυτοέλεγχος 7 βημάτων για επιχειρήσεις (PDF, 2 σελίδες, στα Αγγλικά)" },
  { href: "/downloads/cyprus-economy-quarterly-summary-q3-2026.pdf", en: "Cyprus Economy — Quarterly Summary (Q3 2026)", el: "Κυπριακή οικονομία — Τριμηνιαία σύνοψη (Γ' τρίμ. 2026)", den: "Growth, jobs, prices and housing from CYSTAT and Eurostat (PDF)", del: "Ανάπτυξη, απασχόληση, τιμές και στέγαση από ΚΥΣΤΑΤ και Eurostat (PDF, στα Αγγλικά)" },
];

/** Free PDF downloads + free AML seminar with certificate. */
export function FreeDownloads({ lang = "en" }: { lang?: Lang }) {
  const el = lang === "el";
  return (
    <section aria-labelledby="free-downloads" className="space-y-3">
      <h2 id="free-downloads" className="text-2xl font-serif font-semibold">{el ? "Δωρεάν οδηγοί και σεμινάριο" : "Free guides and seminar"}</h2>
      <div className="grid md:grid-cols-3 gap-4">
        {FILES.map((f) => (
          <a key={f.href} href={f.href} download className="group rounded-xl border bg-card p-5 space-y-2 hover:shadow-lg transition-shadow">
            <Download className="h-6 w-6 text-primary" aria-hidden />
            <span className="block font-serif text-lg font-semibold group-hover:underline">{el ? f.el : f.en}</span>
            <span className="block text-sm text-muted-foreground">{el ? f.del : f.den}</span>
            <span className="inline-block text-sm font-medium text-primary">{el ? "Λήψη PDF" : "Download PDF"}</span>
          </a>
        ))}
        <Link to="/financial-literacy/academy/aml-compliance-basics" className="group rounded-xl border-2 border-primary bg-primary/5 p-5 space-y-2 hover:shadow-lg transition-shadow">
          <GraduationCap className="h-6 w-6 text-primary" aria-hidden />
          <span className="block font-serif text-lg font-semibold group-hover:underline">{el ? "Δωρεάν σεμινάριο ΚΞΧ με βεβαίωση" : "Free AML seminar with certificate"}</span>
          <span className="block text-sm text-muted-foreground">{el ? "7 σύντομα μαθήματα online, σύντομο κουίζ και βεβαίωση για το LinkedIn σας." : "7 short online lessons at your own pace, a quick quiz and a certificate you can share on LinkedIn."}</span>
          <span className="inline-block text-sm font-medium text-primary">{el ? "Ξεκινήστε δωρεάν" : "Start free"}</span>
        </Link>
      </div>
    </section>
  );
}
