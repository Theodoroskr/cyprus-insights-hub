/** Certificate quiz: 3 questions per programme. Source for the seeded academy_quiz_questions rows. */
export type QuizSeed = { q_en: string; q_el: string; opts_en: string[]; opts_el: string[]; correct: number; lesson: string };

/** All answers must be right; returns the positions (0-based) answered wrongly. Mirrors submit_academy_quiz. */
export function gradeQuiz(correct: number[], answers: (number | null | undefined)[]) {
  const wrong = correct.map((c, i) => (answers[i] === c ? -1 : i)).filter((i) => i >= 0);
  return { passed: correct.length > 0 && wrong.length === 0, wrong };
}

export const QUIZ_SEED: Record<string, QuizSeed[]> = {
  "money-management-essentials": [
    { q_en: "What is the main purpose of a monthly budget?", q_el: "Ποιος είναι ο βασικός σκοπός ενός μηνιαίου προϋπολογισμού;",
      opts_en: ["To plan where your income goes before you spend it", "To get a bigger loan from the bank", "To avoid paying tax"], opts_el: ["Να σχεδιάσετε πού θα πάει το εισόδημά σας πριν το ξοδέψετε", "Να πάρετε μεγαλύτερο δάνειο από την τράπεζα", "Να αποφύγετε την πληρωμή φόρων"], correct: 0, lesson: "creating-a-monthly-budget" },
    { q_en: "An emergency fund is usually recommended to cover…", q_el: "Ένα ταμείο έκτακτης ανάγκης συνήθως προτείνεται να καλύπτει…",
      opts_en: ["One week of expenses", "Three to six months of essential expenses", "Your next holiday"], opts_el: ["Μία εβδομάδα εξόδων", "Τρεις έως έξι μήνες βασικών εξόδων", "Τις επόμενες διακοπές σας"], correct: 1, lesson: "building-emergency-savings" },
    { q_en: "If prices rise 3% a year and your savings earn 1%, your money's buying power…", q_el: "Αν οι τιμές αυξάνονται 3% τον χρόνο και οι αποταμιεύσεις σας αποδίδουν 1%, η αγοραστική σας δύναμη…",
      opts_en: ["Goes up", "Stays the same", "Goes down"], opts_el: ["Αυξάνεται", "Μένει ίδια", "Μειώνεται"], correct: 2, lesson: "understanding-inflation" },
  ],
  "credit-and-responsible-borrowing": [
    { q_en: "Which figure best compares the full yearly cost of two loans?", q_el: "Ποιο μέγεθος συγκρίνει καλύτερα το πλήρες ετήσιο κόστος δύο δανείων;",
      opts_en: ["The monthly payment", "The APR (annual percentage rate)", "The loan amount"], opts_el: ["Η μηνιαία δόση", "Το ΣΕΠΕ (συνολικό ετήσιο πραγματικό επιτόκιο)", "Το ποσό του δανείου"], correct: 1, lesson: "interest-rates-and-apr" },
    { q_en: "Paying only the minimum on a credit card each month usually means…", q_el: "Αν πληρώνετε μόνο την ελάχιστη δόση της πιστωτικής κάρτας κάθε μήνα, συνήθως…",
      opts_en: ["You pay much more interest over time", "Your debt disappears faster", "You pay no interest"], opts_el: ["Πληρώνετε πολύ περισσότερους τόκους με τον χρόνο", "Το χρέος εξοφλείται γρηγορότερα", "Δεν πληρώνετε τόκους"], correct: 0, lesson: "credit-cards" },
    { q_en: "Which is a warning sign of over-indebtedness?", q_el: "Ποιο είναι προειδοποιητικό σημάδι υπερχρέωσης;",
      opts_en: ["Saving a little every month", "Borrowing to pay existing debts", "Checking your credit report once a year"], opts_el: ["Αποταμίευση ενός μικρού ποσού κάθε μήνα", "Δανεισμός για να πληρώσετε υπάρχοντα χρέη", "Έλεγχος της πιστοληπτικής σας έκθεσης μία φορά τον χρόνο"], correct: 1, lesson: "over-indebtedness-warning-signs" },
  ],
  "digital-financial-literacy": [
    { q_en: "Your bank texts you a link asking you to confirm your card details. What should you do?", q_el: "Η τράπεζά σας στέλνει μήνυμα με σύνδεσμο για επιβεβαίωση στοιχείων κάρτας. Τι κάνετε;",
      opts_en: ["Click the link and confirm quickly", "Ignore the link and contact the bank using its official number or app", "Reply with your PIN"], opts_el: ["Πατάτε τον σύνδεσμο και επιβεβαιώνετε γρήγορα", "Αγνοείτε τον σύνδεσμο και επικοινωνείτε με την τράπεζα από τον επίσημο αριθμό ή την εφαρμογή της", "Απαντάτε με το PIN σας"], correct: 1, lesson: "phishing-and-social-engineering" },
    { q_en: "Which is a typical sign of a fraudulent investment scheme?", q_el: "Ποιο είναι τυπικό σημάδι δόλιου επενδυτικού σχήματος;",
      opts_en: ["Guaranteed high returns with no risk", "A licence you can check on the regulator's register", "Clear written fees"], opts_el: ["Εγγυημένες υψηλές αποδόσεις χωρίς κίνδυνο", "Άδεια που μπορείτε να ελέγξετε στο μητρώο της εποπτικής αρχής", "Ξεκάθαρες γραπτές χρεώσεις"], correct: 0, lesson: "fraudulent-investment-schemes" },
    { q_en: "What makes online banking log-ins much safer?", q_el: "Τι κάνει τη σύνδεση στην ηλεκτρονική τραπεζική πολύ πιο ασφαλή;",
      opts_en: ["Using the same password everywhere", "Two-step verification (a code or app approval)", "Saving your password in an email"], opts_el: ["Ο ίδιος κωδικός παντού", "Επαλήθευση δύο βημάτων (κωδικός ή έγκριση από εφαρμογή)", "Αποθήκευση του κωδικού σε email"], correct: 1, lesson: "digital-identity-protection" },
  ],
  "savings-and-investment-fundamentals": [
    { q_en: "Compound interest means you earn interest on…", q_el: "Ανατοκισμός σημαίνει ότι κερδίζετε τόκο…",
      opts_en: ["Only the money you first put in", "Your original money plus the interest already earned", "Nothing until the account closes"], opts_el: ["Μόνο στο αρχικό ποσό", "Στο αρχικό ποσό συν τους τόκους που έχετε ήδη κερδίσει", "Σε τίποτα μέχρι να κλείσει ο λογαριασμός"], correct: 1, lesson: "compound-interest" },
    { q_en: "Why do investors diversify?", q_el: "Γιατί οι επενδυτές διαφοροποιούν το χαρτοφυλάκιό τους;",
      opts_en: ["To spread risk across different investments", "To guarantee a profit", "To avoid all fees"], opts_el: ["Για να μοιράσουν τον κίνδυνο σε διαφορετικές επενδύσεις", "Για να εξασφαλίσουν σίγουρο κέρδος", "Για να αποφύγουν κάθε χρέωση"], correct: 0, lesson: "investment-diversification" },
    { q_en: "Generally, investments with higher expected returns…", q_el: "Γενικά, οι επενδύσεις με υψηλότερη αναμενόμενη απόδοση…",
      opts_en: ["Carry lower risk", "Carry higher risk", "Carry no risk"], opts_el: ["Έχουν χαμηλότερο κίνδυνο", "Έχουν υψηλότερο κίνδυνο", "Δεν έχουν κίνδυνο"], correct: 1, lesson: "risk-and-return" },
  ],
  "financial-literacy-for-entrepreneurs": [
    { q_en: "A profitable business can still run out of cash when…", q_el: "Μια κερδοφόρα επιχείρηση μπορεί να μείνει χωρίς μετρητά όταν…",
      opts_en: ["Customers pay late while bills are due now", "Sales go up and customers pay on time", "It has no debts"], opts_el: ["Οι πελάτες πληρώνουν αργά ενώ οι λογαριασμοί είναι πληρωτέοι τώρα", "Οι πωλήσεις αυξάνονται και οι πελάτες πληρώνουν έγκαιρα", "Δεν έχει χρέη"], correct: 0, lesson: "business-cash-flow" },
    { q_en: "Working capital is…", q_el: "Το κεφάλαιο κίνησης είναι…",
      opts_en: ["Current assets minus current liabilities", "Total yearly sales", "The owner's salary"], opts_el: ["Κυκλοφορούν ενεργητικό μείον βραχυπρόθεσμες υποχρεώσεις", "Οι συνολικές ετήσιες πωλήσεις", "Ο μισθός του ιδιοκτήτη"], correct: 0, lesson: "working-capital" },
    { q_en: "What is a good first step with an overdue invoice?", q_el: "Ποιο είναι ένα καλό πρώτο βήμα με ένα ληξιπρόθεσμο τιμολόγιο;",
      opts_en: ["Wait and hope it gets paid", "Send a clear, polite reminder with the amount and due date", "Stop all work with every customer"], opts_el: ["Περιμένετε μήπως πληρωθεί", "Στέλνετε σαφή, ευγενική υπενθύμιση με ποσό και ημερομηνία λήξης", "Σταματάτε τη συνεργασία με όλους τους πελάτες"], correct: 1, lesson: "managing-overdue-receivables" },
  ],
  "aml-compliance-basics": [
    { q_en: "Who is a beneficial owner?", q_el: "Ποιος είναι πραγματικός δικαιούχος;",
      opts_en: ["The company's bank", "The person who ultimately owns or controls the company (typically more than 25%)", "Any employee with signing rights"], opts_el: ["Η τράπεζα της εταιρείας", "Το πρόσωπο που τελικά κατέχει ή ελέγχει την εταιρεία (συνήθως πάνω από 25%)", "Οποιοσδήποτε υπάλληλος με δικαίωμα υπογραφής"], correct: 1, lesson: "beneficial-ownership" },
    { q_en: "Under a risk-based approach, higher-risk customers get…", q_el: "Με την προσέγγιση βάσει κινδύνου, οι πελάτες υψηλότερου κινδύνου υπόκεινται σε…",
      opts_en: ["Enhanced due diligence", "No checks at all", "The same checks as everyone"], opts_el: ["Ενισχυμένη δέουσα επιμέλεια", "Κανέναν έλεγχο", "Τους ίδιους ελέγχους με όλους"], correct: 0, lesson: "risk-based-approach" },
    { q_en: "In Cyprus, suspicious transactions are reported to…", q_el: "Στην Κύπρο, οι ύποπτες συναλλαγές αναφέρονται στη…",
      opts_en: ["The customer", "MOKAS, the Unit for Combating Money Laundering", "The company's social media followers"], opts_el: ["Τον πελάτη", "ΜΟΚΑΣ, τη Μονάδα Καταπολέμησης Αδικημάτων Συγκάλυψης", "Τους ακόλουθους της εταιρείας στα μέσα κοινωνικής δικτύωσης"], correct: 1, lesson: "red-flags-and-reporting" },
  ],
};
