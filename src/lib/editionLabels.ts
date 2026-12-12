import type { ExtrasLabels } from "@/components/broadsheet/BroadsheetExtras";
import { articlePath } from "@/lib/articleUrl";
import { SITE_URL } from "@/lib/seo";

/** Front-page block headings, worded for the searches each edition should rank for. */
export function editionExtras(edition: "cy" | "gr" | "intl", greek: boolean): ExtrasLabels {
  if (edition === "cy") return greek
    ? { whatsNews: "Επιχειρηματικές Ειδήσεις Κύπρου Σήμερα", pillarA: "Κύπρος: Επιχειρήσεις, ΕΚΚ & Κεντρική Τράπεζα", pillarB: "Διεθνή", mostRead: "Οι Πιο Δημοφιλείς Ειδήσεις Κύπρου" }
    : { whatsNews: "Cyprus Business News Today", pillarA: "Cyprus Business, CySEC & Central Bank", pillarB: "International", mostRead: "Most Read Cyprus Business News" };
  if (edition === "gr" && greek) return { whatsNews: "Τι Νέα", pillarA: "Ελλάδα & Κύπρος", pillarB: "Διεθνή", mostRead: "Τα Πιο Δημοφιλή" };
  return { whatsNews: "What's News", pillarA: edition === "gr" ? "Greece & Cyprus" : "Cyprus & Greece", pillarB: "International", mostRead: "Most Read" };
}

export const CY_HOME_SEO = {
  en: {
    title: "Cyprus Business News Today: Companies, CySEC & Central Bank",
    description: "Today's Cyprus business news: companies, CySEC and Central Bank of Cyprus decisions, banking, property and official economic data, in English and Greek.",
    h1: "Cyprus business news today: companies, CySEC, Central Bank of Cyprus and the economy",
    mostRead: "Most Read Cyprus Business News",
  },
  el: {
    title: "Επιχειρηματικές Ειδήσεις Κύπρου: Εταιρείες, ΕΚΚ & Κεντρική Τράπεζα",
    description: "Οι σημερινές επιχειρηματικές ειδήσεις της Κύπρου: εταιρείες, αποφάσεις ΕΚΚ (CySEC) και Κεντρικής Τράπεζας Κύπρου, τράπεζες, ακίνητα και επίσημα οικονομικά στοιχεία.",
    h1: "Επιχειρηματικές ειδήσεις Κύπρου σήμερα: εταιρείες, ΕΚΚ, Κεντρική Τράπεζα Κύπρου και οικονομία",
    mostRead: "Οι Πιο Δημοφιλείς Ειδήσεις Κύπρου",
  },
} as const;

/** Most Read as a list search engines can read; only stories actually shown. */
export function mostReadJsonLd(rows: { article_id: string; title: string }[], name: string) {
  if (!rows.length) return undefined;
  return {
    "@context": "https://schema.org", "@type": "ItemList", name,
    itemListElement: rows.slice(0, 10).map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.title, url: `${SITE_URL}${articlePath(r.article_id, r.title)}` })),
  };
}
