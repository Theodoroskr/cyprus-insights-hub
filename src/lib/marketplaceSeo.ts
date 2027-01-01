import type { SiteLang } from "@/lib/siteLang";

type Limits = { headline: number; summaryWords: number; bodyMin: number; bodyMax: number };
type Pkg = { name: string; price_cents: number; credits: number };

const EN = {
  seoTitle: "Advertise in Cyprus & Greece: Sponsored Articles, Free Press Release, Banners | BHub Network",
  seoDescription: "Publish a free press release, sponsored business articles from €149 and monthly banner ads on BusinessHub.cy across the Cyprus, Greece and International editions.",
  home: "Home",
  kicker: "BHub Network · Marketplace · Advertising & PR",
  h1: "Advertise to business readers in Cyprus, Greece and beyond",
  intro: "Publish your company's free press release, run a sponsored article or book banner advertising for a full calendar month on the Cyprus, Greece and International editions. Every submission is checked by our editors.",
  tabPr: "Free Press Release", tabArticles: "Sponsored Articles", tabBanners: "Banner Advertising", tabDashboard: "My dashboard",
  prKicker: "One per company · Free",
  prH2: "Publish your company press release for free",
  prIntro: "Send one press release for editorial review in Cyprus (English or Greek), Greece (Greek) or International (English). There is no charge and no article credit is used.",
  prRules: [
    "One free submission per company, across all editions.",
    "Use an account with your confirmed company email address. Personal mailboxes such as Gmail can’t be used; if your company has no email domain, write to info@businesshub.cy.",
    "Our editors can approve, request changes or reject it.",
    "Accepted announcements are labelled “Press release”, never presented as independent reporting or paid sponsored content.",
  ],
  limits: (l: Limits) => `Headline up to ${l.headline} characters; summary up to ${l.summaryWords} words; body ${l.bodyMin}–${l.bodyMax} words.`,
  howH2: "How sponsored articles work",
  how: [
    "Add one or more packages to your cart and pay once.",
    "Write your article. One credit covers one article in one edition: Cyprus (English or Greek), Greece (Greek) or International (English).",
    "Submit it. A credit is reserved while our editors review it; a rejected article gets its credit back.",
    "Once approved, it is published with a clear “Sponsored Content” label.",
  ],
  reqH2: "Article requirements",
  req: ["Cover image with caption and credit, plus up to two more images", "Up to two external links"],
  faqH2: "Advertising & press release questions",
  faq: [
    { q: "How do I publish a press release in Cyprus for free?", a: "Create a free buyer account with your company details and submit one press release. Our editors review it and publish it labelled “Press release” in the edition you choose." },
    { q: "How much does a sponsored article cost?", a: "One sponsored article costs €149 (valid 90 days). Packages of 6 for €699 and 12 for €1,199 are valid for 12 months." },
    { q: "Can I publish in Greek and in Greece?", a: "Yes. Each credit covers one article in one edition: Cyprus in English or Greek, Greece in Greek, or International in English." },
    { q: "How does banner advertising work?", a: "Banners are booked per calendar month, from the 1st to the 1st, in one edition or all three. Creative is due 5 business days before launch and no slot is ever double-booked." },
    { q: "Are sponsored articles labelled?", a: "Always. Paid articles carry a clear “Sponsored Content” label and free releases a “Press release” label, so readers never confuse them with our reporting." },
  ],
};

const EL: typeof EN = {
  seoTitle: "Διαφήμιση σε Κύπρο & Ελλάδα: Χορηγούμενα Άρθρα, Δωρεάν Δελτίο Τύπου, Banners | BHub Network",
  seoDescription: "Δημοσιεύστε δωρεάν δελτίο τύπου, χορηγούμενα επιχειρηματικά άρθρα από €149 και μηνιαία διαφήμιση banner στις εκδόσεις Κύπρου, Ελλάδας και International του BusinessHub.cy.",
  home: "Αρχική",
  kicker: "BHub Network · Marketplace · Διαφήμιση & Δελτία Τύπου",
  h1: "Διαφημιστείτε σε επιχειρηματικούς αναγνώστες σε Κύπρο, Ελλάδα και διεθνώς",
  intro: "Δημοσιεύστε δωρεάν το δελτίο τύπου της εταιρείας σας, ένα χορηγούμενο άρθρο ή κλείστε διαφήμιση banner για έναν ολόκληρο ημερολογιακό μήνα στις εκδόσεις Κύπρου, Ελλάδας και International. Κάθε υποβολή ελέγχεται από τη σύνταξη.",
  tabPr: "Δωρεάν Δελτίο Τύπου", tabArticles: "Χορηγούμενα Άρθρα", tabBanners: "Διαφήμιση Banner", tabDashboard: "Ο λογαριασμός μου",
  prKicker: "Ένα ανά εταιρεία · Δωρεάν",
  prH2: "Δημοσιεύστε δωρεάν το δελτίο τύπου της εταιρείας σας",
  prIntro: "Στείλτε ένα δελτίο τύπου για έλεγχο από τη σύνταξη στην έκδοση Κύπρου (Αγγλικά ή Ελληνικά), Ελλάδας (Ελληνικά) ή International (Αγγλικά). Χωρίς χρέωση και χωρίς χρήση πίστωσης άρθρου.",
  prRules: [
    "Μία δωρεάν υποβολή ανά εταιρεία, σε όλες τις εκδόσεις.",
    "Χρησιμοποιήστε λογαριασμό με το επιβεβαιωμένο εταιρικό σας email. Προσωπικά email όπως το Gmail δεν γίνονται δεκτά· αν η εταιρεία σας δεν έχει δικό της domain, γράψτε στο info@businesshub.cy.",
    "Η σύνταξη μπορεί να το εγκρίνει, να ζητήσει αλλαγές ή να το απορρίψει.",
    "Οι εγκεκριμένες ανακοινώσεις φέρουν την ένδειξη «Δελτίο τύπου» και δεν παρουσιάζονται ποτέ ως ανεξάρτητο ρεπορτάζ ή χορηγούμενο περιεχόμενο.",
  ],
  limits: (l: Limits) => `Τίτλος έως ${l.headline} χαρακτήρες· περίληψη έως ${l.summaryWords} λέξεις· κείμενο ${l.bodyMin}–${l.bodyMax} λέξεις.`,
  howH2: "Πώς λειτουργούν τα χορηγούμενα άρθρα",
  how: [
    "Προσθέστε ένα ή περισσότερα πακέτα στο καλάθι και πληρώστε μία φορά.",
    "Γράψτε το άρθρο σας. Μία πίστωση καλύπτει ένα άρθρο σε μία έκδοση: Κύπρος (Αγγλικά ή Ελληνικά), Ελλάδα (Ελληνικά) ή International (Αγγλικά).",
    "Υποβάλετέ το. Η πίστωση δεσμεύεται όσο το εξετάζει η σύνταξη· αν απορριφθεί, η πίστωση επιστρέφεται.",
    "Μετά την έγκριση δημοσιεύεται με σαφή ένδειξη «Χορηγούμενο περιεχόμενο».",
  ],
  reqH2: "Προδιαγραφές άρθρου",
  req: ["Κεντρική εικόνα με λεζάντα και πηγή, και έως δύο επιπλέον εικόνες", "Έως δύο εξωτερικοί σύνδεσμοι"],
  faqH2: "Ερωτήσεις για διαφήμιση και δελτία τύπου",
  faq: [
    { q: "Πώς δημοσιεύω δωρεάν δελτίο τύπου στην Κύπρο;", a: "Δημιουργήστε δωρεάν λογαριασμό με τα στοιχεία της εταιρείας σας και υποβάλετε ένα δελτίο τύπου. Η σύνταξη το ελέγχει και το δημοσιεύει με την ένδειξη «Δελτίο τύπου» στην έκδοση που επιλέγετε." },
    { q: "Πόσο κοστίζει ένα χορηγούμενο άρθρο;", a: "Ένα χορηγούμενο άρθρο κοστίζει €149 (ισχύ 90 ημερών). Πακέτα 6 άρθρων για €699 και 12 για €1.199 ισχύουν 12 μήνες." },
    { q: "Μπορώ να δημοσιεύσω στα Ελληνικά και στην Ελλάδα;", a: "Ναι. Κάθε πίστωση καλύπτει ένα άρθρο σε μία έκδοση: Κύπρος στα Αγγλικά ή Ελληνικά, Ελλάδα στα Ελληνικά ή International στα Αγγλικά." },
    { q: "Πώς λειτουργεί η διαφήμιση banner;", a: "Τα banners κλείνονται ανά ημερολογιακό μήνα, από την 1η έως την 1η, σε μία ή και στις τρεις εκδόσεις. Το υλικό παραδίδεται 5 εργάσιμες πριν την έναρξη και καμία θέση δεν κλείνεται διπλά." },
    { q: "Φέρουν ένδειξη τα χορηγούμενα άρθρα;", a: "Πάντα. Τα πληρωμένα άρθρα φέρουν σαφή ένδειξη «Χορηγούμενο περιεχόμενο» και τα δωρεάν δελτία την ένδειξη «Δελτίο τύπου», ώστε οι αναγνώστες να τα ξεχωρίζουν από το ρεπορτάζ μας." },
  ],
};

export const MP_TEXT: Record<SiteLang, typeof EN> = { en: EN, el: EL };

/** FAQ + offer catalogue structured data; only facts shown on the page. */
export function mpJsonLd(lang: SiteLang, siteUrl: string, packages: Pkg[]) {
  const t = MP_TEXT[lang];
  const url = `${siteUrl}/marketplace`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage", "@id": `${url}#faq`, inLanguage: lang === "el" ? "el" : "en",
        mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "OfferCatalog", "@id": `${url}#offers`, name: t.tabArticles, url,
        itemListElement: packages.map((p) => ({
          "@type": "Offer", name: p.name, price: (p.price_cents / 100).toFixed(2), priceCurrency: "EUR", availability: "https://schema.org/InStock",
          seller: { "@type": "Organization", name: "BusinessHub.cy", url: siteUrl },
        })),
      },
    ],
  };
}
