import { Link } from "react-router-dom";
import { CheckCircle2, AlertTriangle, ArrowRight, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { FL_BG, FL_TINT, FL_TEXT, type FlAccent } from "@/lib/finlitPalette";

type L = { en: string; el: string };
type Guide = {
  id: string; accent: FlAccent; title: L; intro: L;
  keyPoints: L[]; checklistTitle: L; checklist: L[]; warning: L;
  links: { to: string; label: L; external?: boolean }[];
};

const GUIDES: Guide[] = [
  {
    id: "interest-rate", accent: 1,
    title: { en: "Know your interest rate", el: "Γνωρίστε το επιτόκιό σας" },
    intro: { en: "The headline interest rate is not the full cost of a loan. The APR adds the fees and charges, so it is the number to compare.", el: "Το ονομαστικό επιτόκιο δεν είναι το πλήρες κόστος ενός δανείου. Το ΣΕΠΕ προσθέτει τα τέλη και τις χρεώσεις, γι' αυτό είναι ο αριθμός που συγκρίνετε." },
    keyPoints: [
      { en: "Nominal rate: the interest charged on the amount you owe.", el: "Ονομαστικό επιτόκιο: ο τόκος που χρεώνεται στο ποσό που οφείλετε." },
      { en: "APR (ΣΕΠΕ): interest plus arrangement fees, account charges and required insurance, as one yearly rate.", el: "ΣΕΠΕ: τόκος μαζί με τέλη έγκρισης, χρεώσεις λογαριασμού και υποχρεωτική ασφάλιση, ως ένα ετήσιο ποσοστό." },
      { en: "Variable rates move with the market, so your instalment can rise.", el: "Τα κυμαινόμενα επιτόκια ακολουθούν την αγορά, άρα η δόση σας μπορεί να αυξηθεί." },
    ],
    checklistTitle: { en: "Before you sign, ask the lender", el: "Πριν υπογράψετε, ρωτήστε τον δανειστή" },
    checklist: [
      { en: "What is the APR, not just the interest rate?", el: "Ποιο είναι το ΣΕΠΕ, όχι μόνο το επιτόκιο;" },
      { en: "What is the total amount I will repay?", el: "Ποιο είναι το συνολικό ποσό που θα αποπληρώσω;" },
      { en: "Is the rate fixed or variable, and what is it linked to?", el: "Το επιτόκιο είναι σταθερό ή κυμαινόμενο, και με τι συνδέεται;" },
      { en: "What fees apply for early repayment or a missed payment?", el: "Ποια τέλη ισχύουν για πρόωρη αποπληρωμή ή καθυστέρηση δόσης;" },
      { en: "Can I have the standard pre-contract information sheet to compare offers?", el: "Μπορώ να πάρω το τυποποιημένο έντυπο προσυμβατικής ενημέρωσης για να συγκρίνω προσφορές;" },
    ],
    warning: { en: "If the monthly instalment is the only number you are shown, ask for the APR and total cost in writing.", el: "Αν το μόνο που σας δείχνουν είναι η μηνιαία δόση, ζητήστε γραπτώς το ΣΕΠΕ και το συνολικό κόστος." },
    links: [
      { to: "/financial-literacy/calculators", label: { en: "Loan calculator", el: "Υπολογιστής δανείου" } },
      { to: "/financial-literacy/academy/credit-and-responsible-borrowing", label: { en: "Course: Credit & Responsible Borrowing", el: "Μάθημα: Πίστωση και υπεύθυνος δανεισμός" } },
    ],
  },
  {
    id: "stop-the-scam", accent: 4,
    title: { en: "Stop the scam", el: "Σταματήστε την απάτη" },
    intro: { en: "Investment and phone fraud relies on urgency and trust. A few checks before you pay stop most of it.", el: "Η επενδυτική και τηλεφωνική απάτη στηρίζεται στη βιασύνη και την εμπιστοσύνη. Λίγοι έλεγχοι πριν πληρώσετε σταματούν τις περισσότερες." },
    keyPoints: [
      { en: "Fake investment platforms advertised on social media, often with celebrity faces.", el: "Ψεύτικες επενδυτικές πλατφόρμες που διαφημίζονται στα μέσα κοινωνικής δικτύωσης, συχνά με πρόσωπα διασήμων." },
      { en: "Callers pretending to be your bank, the police or a regulator.", el: "Καλούντες που παριστάνουν την τράπεζά σας, την αστυνομία ή μια εποπτική αρχή." },
      { en: "\"Fund recovery\" offers that target people who already lost money.", el: "Προσφορές «ανάκτησης χρημάτων» που στοχεύουν όσους έχουν ήδη χάσει χρήματα." },
    ],
    checklistTitle: { en: "Before you send money", el: "Πριν στείλετε χρήματα" },
    checklist: [
      { en: "Check the firm is licensed and not on the CySEC warnings list.", el: "Ελέγξτε ότι η εταιρεία έχει άδεια και δεν βρίσκεται στις προειδοποιήσεις της Επιτροπής Κεφαλαιαγοράς." },
      { en: "Hang up and call your bank on the number on your card.", el: "Κλείστε και καλέστε την τράπεζά σας στον αριθμό που αναγράφεται στην κάρτα σας." },
      { en: "Never share PINs, one-time codes or remote-access to your device.", el: "Μην δίνετε ποτέ PIN, κωδικούς μίας χρήσης ή απομακρυσμένη πρόσβαση στη συσκευή σας." },
      { en: "Treat guaranteed high returns and pressure to act now as warning signs.", el: "Θεωρήστε τις εγγυημένες υψηλές αποδόσεις και την πίεση για άμεση απόφαση προειδοποιητικά σημάδια." },
      { en: "If you paid, tell your bank at once and report it to the police.", el: "Αν πληρώσατε, ενημερώστε αμέσως την τράπεζά σας και καταγγείλτε το στην αστυνομία." },
    ],
    warning: { en: "No genuine bank, regulator or police officer will ask you to move money to a \"safe account\".", el: "Καμία πραγματική τράπεζα, εποπτική αρχή ή αστυνομικός δεν θα σας ζητήσει να μεταφέρετε χρήματα σε «ασφαλή λογαριασμό»." },
    links: [
      { to: "https://www.cysec.gov.cy", external: true, label: { en: "CySEC (licences & warnings)", el: "Επιτροπή Κεφαλαιαγοράς (άδειες & προειδοποιήσεις)" } },
      { to: "https://www.police.gov.cy", external: true, label: { en: "Cyprus Police", el: "Αστυνομία Κύπρου" } },
      { to: "/financial-literacy/academy/digital-financial-literacy", label: { en: "Course: Digital Financial Literacy", el: "Μάθημα: Ψηφιακός οικονομικός αλφαβητισμός" } },
    ],
  },
  {
    id: "save-often", accent: 2,
    title: { en: "Save a little, often", el: "Αποταμιεύστε λίγο, συχνά" },
    intro: { en: "An emergency fund turns a broken car or a lost month of income into an inconvenience, not a debt.", el: "Ένα ταμείο έκτακτης ανάγκης κάνει ένα χαλασμένο αυτοκίνητο ή έναν μήνα χωρίς εισόδημα απλή αναστάτωση, όχι χρέος." },
    keyPoints: [
      { en: "A common target is three to six months of essential spending.", el: "Ένας συνηθισμένος στόχος είναι τρεις έως έξι μήνες βασικών εξόδων." },
      { en: "Small regular amounts add up faster than occasional large ones.", el: "Τα μικρά τακτικά ποσά συσσωρεύονται γρηγορότερα από τα περιστασιακά μεγάλα." },
      { en: "Keep the fund separate from your everyday account, but easy to reach.", el: "Κρατήστε το ταμείο χωριστά από τον τρεχούμενο λογαριασμό, αλλά εύκολα προσβάσιμο." },
    ],
    checklistTitle: { en: "Start this month", el: "Ξεκινήστε αυτόν τον μήνα" },
    checklist: [
      { en: "Add up one month of essential bills: rent, food, utilities, loans.", el: "Υπολογίστε έναν μήνα βασικών εξόδων: ενοίκιο, τρόφιμα, λογαριασμοί, δάνεια." },
      { en: "Set an automatic transfer on payday, even a small one.", el: "Ορίστε αυτόματη μεταφορά την ημέρα πληρωμής, έστω και μικρή." },
      { en: "Use a simple split such as 50% needs, 30% wants, 20% saving.", el: "Χρησιμοποιήστε έναν απλό καταμερισμό, π.χ. 50% ανάγκες, 30% επιθυμίες, 20% αποταμίευση." },
      { en: "Only dip in for real emergencies, then top it back up.", el: "Χρησιμοποιήστε το μόνο για πραγματικές ανάγκες και μετά αναπληρώστε το." },
    ],
    warning: { en: "Pay off expensive card or overdraft debt alongside saving; its interest usually outruns savings rates.", el: "Εξοφλήστε ακριβά χρέη καρτών ή υπερανάληψης παράλληλα με την αποταμίευση· ο τόκος τους συνήθως ξεπερνά τα επιτόκια καταθέσεων." },
    links: [
      { to: "/financial-literacy/calculators", label: { en: "Savings calculator", el: "Υπολογιστής αποταμίευσης" } },
      { to: "/sme/tools", label: { en: "Cash Flow Runway tool (for businesses)", el: "Εργαλείο ταμειακής αντοχής (για επιχειρήσεις)" } },
      { to: "/financial-literacy/academy/savings-and-investment-fundamentals", label: { en: "Course: Savings & Investment Fundamentals", el: "Μάθημα: Αποταμίευση και βασικές αρχές επενδύσεων" } },
    ],
  },
];

export function CampaignGuides({ lang }: { lang: "en" | "el" }) {
  const p = (l: L) => (lang === "el" ? l.el : l.en);
  return (
    <div className="space-y-8">
      <nav className="grid md:grid-cols-3 gap-3" aria-label={lang === "el" ? "Οδηγοί" : "Guides"}>
        {GUIDES.map((g) => (
          <a key={g.id} href={`#${g.id}`} className={`rounded-lg border p-4 hover:shadow-sm transition ${FL_TINT[g.accent]}`}>
            <p className={`text-xs uppercase tracking-wide ${FL_TEXT[g.accent]}`}>{lang === "el" ? "Οδηγός" : "Guide"}</p>
            <p className="font-serif font-semibold text-lg">{p(g.title)}</p>
          </a>
        ))}
      </nav>
      {GUIDES.map((g) => (
        <Card key={g.id} id={g.id} className="scroll-mt-24">
          <CardContent className="p-6 space-y-5">
            <h2 className="flex items-center gap-2.5 text-2xl font-serif font-semibold"><span aria-hidden className={`h-6 w-1.5 rounded-full ${FL_BG[g.accent]}`} />{p(g.title)}</h2>
            <p className="text-muted-foreground">{p(g.intro)}</p>
            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <h3 className="font-semibold">{lang === "el" ? "Τι πρέπει να ξέρετε" : "What to know"}</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm">{g.keyPoints.map((k) => <li key={k.en}>{p(k)}</li>)}</ul>
              </div>
              <div className={`rounded-lg p-4 space-y-2 ${FL_TINT[g.accent]}`}>
                <h3 className="font-semibold">{p(g.checklistTitle)}</h3>
                <ul className="space-y-1.5 text-sm">{g.checklist.map((c) => <li key={c.en} className="flex gap-2"><CheckCircle2 className={`h-4 w-4 mt-0.5 shrink-0 ${FL_TEXT[g.accent]}`} />{p(c)}</li>)}</ul>
              </div>
            </div>
            <p className="flex gap-2 rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-3 text-sm"><AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600" />{p(g.warning)}</p>
            <div className="flex flex-wrap gap-2">
              {g.links.map((l) => l.external
                ? <a key={l.to} href={l.to} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm hover:bg-muted">{p(l.label)}<ExternalLink className="h-3.5 w-3.5" /></a>
                : <Link key={l.to + l.label.en} to={l.to} className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm hover:bg-muted">{p(l.label)}<ArrowRight className="h-3.5 w-3.5" /></Link>)}
            </div>
          </CardContent>
        </Card>
      ))}
      <p className="text-xs text-muted-foreground">{lang === "el" ? "Γενική ενημέρωση, όχι οικονομική συμβουλή." : "General information, not financial advice."}</p>
    </div>
  );
}
