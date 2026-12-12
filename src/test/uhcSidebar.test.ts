import { describe, it, expect } from "vitest";
import { cleanArticleMarkdown } from "@/lib/cleanArticleMarkdown";

const article = "Το Επιμελητήριο Αιτωλοακαρνανίας προειδοποιεί ότι κυκλοφορούν μηνύματα που ζητούν πληρωμή μέσω συνδέσμου για δήθεν καταχώριση ή ανανέωση της εγγραφής μιας επιχείρησης, φτάνοντας να απειλούν με διαγραφή.";
const sidebar = "## ΑΡΘΡΑ ΠΡΟΕΔΡΟΥ\n\n![](https://uhc.gr/a.jpg)\n\n6 Σεπτεμβρίου, 2026\n\n## ΕΠΙΜΕΛΗΤΗΡΙΑΚΑ ΝΕΑ\n\n![](https://uhc.gr/b.jpg)\n\n10 Δεκεμβρίου, 2026\n\n## ΠΡΟΣΦΑΤΑ ΝΕΑ\n\nΑΠΟΨΕΙΣ\n\n10 Δεκεμβρίου, 2026";
const sidebarEn = "## PRESIDENT'S ARTICLES\n\n![](https://uhc.gr/a.jpg)\n\n6 September, 2026\n\n## CHAMBER NEWS\n\n10 December, 2026";

describe("website sidebar lists are not part of a story", () => {
  it("keeps the Greek article and drops the uhc.gr lists", () => {
    const out = cleanArticleMarkdown(`${article}\n\n${sidebar}`);
    expect(out).toContain("Επιμελητήριο Αιτωλοακαρνανίας");
    expect(out).not.toMatch(/ΑΡΘΡΑ ΠΡΟΕΔΡΟΥ|ΠΡΟΣΦΑΤΑ ΝΕΑ|Δεκεμβρίου, 2026/);
  });
  it("does the same for the English translation", () => {
    const out = cleanArticleMarkdown(`The Chamber of Aetolia-Acarnania warns that messages are circulating requesting payment via a link for the purported filing or renewal of a business registration, even threatening deletion.\n\n${sidebarEn}`);
    expect(out).toContain("Aetolia-Acarnania");
    expect(out).not.toMatch(/PRESIDENT|CHAMBER NEWS|December, 2026/);
  });
});
