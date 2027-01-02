import { describe, expect, it } from "vitest";
import { datedListing, fullHeadline, isMinistryEnergyRelease, releaseTime } from "../../supabase/functions/scrape-sources/datedListing";

const now = new Date("2027-01-02T10:00:00Z");
const titles = (slug: string, md: string) => datedListing(slug, md, now)!.stories.map((s) => s.title);

describe("official dated lists", () => {
  it("leaves sources without a rule to the existing collector", () => {
    expect(datedListing("ecb", "[Story](https://www.ecb.europa.eu/press/x)", now)).toBeNull();
  });

  it("takes Bank of Cyprus news but never its section pages", () => {
    const md = `- [Annual Reports page](https://www.bankofcyprus.com/en-gb/group/investor-relations/annual-reports/ "Annual Reports")
- [Press Office](https://www.bankofcyprus.com/en-gb/group/news-archive/ "Press Office")
- [![photo](https://www.bankofcyprus.com/a.jpg)](https://www.bankofcyprus.com/en-gb/group/news-archive/indianrupies/)

### [Indian Rupees transactions](https://www.bankofcyprus.com/en-gb/group/news-archive/indianrupies/)

Bank News
28 September 2026

### [An award from last winter](https://www.bankofcyprus.com/en-gb/group/news-archive/award/)

Bank News
26 January 2026`;
    const result = datedListing("bank-of-cyprus-press", md, now)!;
    expect(result.listed).toBe(2);
    expect(result.stories).toEqual([{ title: "Indian Rupees transactions", date: "2026-09-28", url: "https://www.bankofcyprus.com/en-gb/group/news-archive/indianrupies/" }]);
  });

  it("holds EAC outage notices back and keeps its real news", () => {
    const md = `Friday **11/12/2026**
[EAC completes first phase of smart meters](https://www.eac.com.cy/en/smart-meters/)
Friday **27/11/2026**
[Interruption of electricity supply](https://www.eac.com.cy/en/interruption-of-electricity-supply-2/)
Thursday **26/11/2026**
[Scheduled power outages in Paphos](https://www.eac.com.cy/en/outages-paphos/)`;
    expect(titles("eac", md)).toEqual(["EAC completes first phase of smart meters"]);
  });

  it("skips MOKAS training invitations", () => {
    const u = (c: string) => `https://www.law.gov.cy/Law/MOKAS/mokas.nsf/All/${c.repeat(32)}?OpenDocument`;
    expect(titles("mokas", `11/12/2026\n\n[Strategic Analysis Report on sanctions](${u("A")})\n\n23/09/2026\n\n[Programme for Seminar: Terrorist Financing](${u("B")})`))
      .toEqual(["Strategic Analysis Report on sanctions"]);
  });

  it("skips the RES Fund's tender paperwork and reads table dates, not dates in headlines", () => {
    const md = `| 14/12/2026 | [Σχέδιο Χορηγιών (18/05/2026-31/05/2026) για κατοικίες](https://resecfund.org.cy/el/node/240) |
| 01/12/2026 | [Αρ. Διαγωνισμού: 01/2026 - κατάλογος τελικής κατάταξης](https://resecfund.org.cy/el/node/239) |`;
    expect(datedListing("resec-fund", md, now)!.stories.map((s) => s.date)).toEqual(["2026-12-14"]);
  });

  it("keeps only energy releases from the Ministry", () => {
    const base = "https://www.gov.cy/energeia-eborio-viomichania/";
    expect(isMinistryEnergyRelease(`${base}xekinisan-oi-ergasies-gia-ti-geotrisi-pegasus-2/`)).toBe(true);
    expect(isMinistryEnergyRelease(`${base}diethneis-ektheseis-ypiresion-tou-ypourgeiou-energeias-eboriou-kai-viomichanias-2027/`)).toBe(false);
    expect(isMinistryEnergyRelease(`${base}symmetochi-tis-kyprou-stin-china-international-import-expo/`)).toBe(false);
    const md = `[![](https://www.gov.cy/a.jpg)\\\n\\\n21 Δεκεμβρίου 2026 \\\n\\\nΑνακοινωθέν \\\n\\\nΞεκίνησαν οι εργασίες για τη γεώτρηση](${base}ergasies-gia-ti-geotrisi/)`;
    expect(datedListing("energy-gov-cy", md, now)!.stories[0]).toMatchObject({ date: "2026-12-21", title: "Ξεκίνησαν οι εργασίες για τη γεώτρηση" });
  });

  it("reports an unreadable page as empty rather than as 'nothing new'", () => {
    expect(datedListing("alphabank-cy", "Service unavailable", now)!.listed).toBe(0);
  });

  it("restores shortened headlines only from the matching page", () => {
    expect(fullHeadline("Έναρξη κατασκευής τ...", "# Έναρξη κατασκευής του κοιτάσματος\n\ntext")).toBe("Έναρξη κατασκευής του κοιτάσματος");
    expect(fullHeadline("Έναρξη κατασκευής τ...", "# Another page heading")).toBe("Έναρξη κατασκευής τ...");
  });

  it("dates older releases by their own day", () => {
    expect(releaseTime("2026-12-14", now)).toBe("2026-12-14T09:00:00.000Z");
    expect(releaseTime("2027-01-02", now)).toBe(now.toISOString());
  });
});
