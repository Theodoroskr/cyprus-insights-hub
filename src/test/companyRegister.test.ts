import { describe, it, expect } from "vitest";
import {
  ADDABLE_STATUSES, COMPANY_HEADER, addressRow, companyRow, districtOf, headerMatches, parseCsvLine, registerDate, registerFilesUnchanged, wholeLines,
} from "../../supabase/functions/_shared/companyRegister";

const line = (f: string[]) => parseCsvLine(f.join(","));

describe("Registrar register import rules", () => {
  const fileDates = { companies_modified: "Wed, 02 Dec 2026 07:56:07 GMT", addresses_modified: "Wed, 02 Dec 2026 07:54:22 GMT" };
  it("skips unchanged official files after a completed import", () => {
    expect(registerFilesUnchanged(fileDates, { ...fileDates })).toBe(true);
  });
  it.each(["companies_modified", "addresses_modified"] as const)("imports when %s changes", (file) => {
    expect(registerFilesUnchanged(fileDates, { ...fileDates, [file]: "new date" })).toBe(false);
  });
  it("imports on first run or when explicitly forced", () => {
    expect(registerFilesUnchanged(null, fileDates)).toBe(false);
    expect(registerFilesUnchanged(fileDates, fileDates, true)).toBe(false);
  });
  it("does not treat missing file dates as proof of unchanged files", () => {
    const missing = { companies_modified: "", addresses_modified: "" };
    expect(registerFilesUnchanged(missing, missing)).toBe(false);
  });
  it("reads the district from the end of the registered-office text, and never guesses", () => {
    expect(districtOf("1905, Λευκωσία, Κύπρος")).toBe("Nicosia");
    expect(districtOf("Μέσα Γειτονιά, Λεμεσός, Κύπρος")).toBe("Limassol");
    expect(districtOf("Κάτω Πάφος, Κύπρος")).toBe("Paphos");
    expect(districtOf("Παραλίμνι, Κύπρος")).toBe("Famagusta");
    expect(districtOf("Λάρνακα")).toBe("Larnaca");
    expect(districtOf("Moscow, Ρωσία")).toBeNull();
    expect(districtOf("Κερύνεια, Κύπρος")).toBeNull();
    expect(districtOf(" ")).toBeNull();
    expect(districtOf("Κύπρος")).toBeNull();
  });

  it("splits quoted fields with commas and doubled quotes", () => {
    expect(parseCsvLine('24,"Δάμωνος, ","KARMAZI ""A"", Flat 51, ","Λεμεσός, Κύπρος"')).toEqual(["24", "Δάμωνος, ", 'KARMAZI "A", Flat 51, ', "Λεμεσός, Κύπρος"]);
  });

  it("turns an active company line into a directory row with the directory's status label", () => {
    const res = companyRow(line(["FORVOX  LAB LTD", "502038", "C", "Εταιρεία", "Ιδιωτική", "ACR", "Τελευταίο Όνομα", "27/11/2026", "Εγγεγραμμένη", "", "987654"]));
    expect(res).toEqual({ row: {
      registration_no: "502038", reg_num: 502038, company_name: "FORVOX LAB LTD", status: "Active", status_source: "Εγγεγραμμένη",
      sub_type: "Ιδιωτική", registration_date: "2026-11-27", status_date: null, address_seq_no: "987654",
    } });
    expect(ADDABLE_STATUSES).toContain("Active");
  });

  it("maps struck-off companies to Dissolved, which is never added as a new profile", () => {
    const res = companyRow(line(["OLD CO LTD", "12", "C", "Εταιρεία", "Ιδιωτική", "ACR", "Τελευταίο Όνομα", "01/02/1960", "Διαγραμμένη", "16/08/1974", ""]));
    expect("row" in res && res.row.status).toBe("Dissolved");
    expect(ADDABLE_STATUSES).not.toContain("Dissolved");
  });

  it("skips business names, partnerships and overseas companies, which reuse company numbers", () => {
    for (const code of ["B", "P", "O", "N"]) {
      expect(companyRow(line(["SOME NAME", "1", code, "x", "", "ACR", "x", "20/06/1923", "Εγγεγραμμένη", "", ""]))).toEqual({ skip: "not_company" });
    }
  });

  it("skips a status it does not know instead of inventing one, and rejects broken rows", () => {
    expect(companyRow(line(["X LTD", "5", "C", "Εταιρεία", "", "ACR", "x", "20/06/1923", "Κάτι Νέο", "", ""]))).toEqual({ skip: "unknown_status" });
    expect(companyRow(line(["", "5", "C", "Εταιρεία", "", "ACR", "x", "20/06/1923", "Εγγεγραμμένη", "", ""]))).toEqual({ skip: "invalid" });
    expect(companyRow(line(["X LTD", "HE5", "C", "Εταιρεία", "", "ACR", "x", "20/06/1923", "Εγγεγραμμένη", "", ""]))).toEqual({ skip: "invalid" });
    expect(companyRow(["X LTD", "5", "C"])).toEqual({ skip: "invalid" });
  });

  it("reads register dates and leaves bad ones blank", () => {
    expect(registerDate("20/06/1923")).toBe("1923-06-20");
    expect(registerDate("1923-06-20")).toBeNull();
    expect(registerDate("")).toBeNull();
  });

  it("keeps address rows by their reference number only", () => {
    expect(addressRow(parseCsvLine('28,"Σινά, 3, ","Flat 301, ","1905, Λευκωσία, Κύπρος"'))).toEqual({ address_seq_no: "28", city: "Nicosia" });
    expect(addressRow(["ADDRESS_SEQ_NO", "STREET", "BUILDING", "TERRITORY"])).toBeNull();
  });

  it("cuts a partial read at the last complete line so no row is split or read twice", () => {
    const enc = new TextEncoder();
    const all = enc.encode("\uFEFFA,B\nΛεμεσός,1\nΠάφος,2\n");
    const cut = all.subarray(0, all.length - 4);
    const first = wholeLines(cut, false);
    expect(first.lines).toEqual(["A,B", "Λεμεσός,1"]);
    const rest = wholeLines(all.subarray(first.used), true);
    expect(rest.lines).toEqual(["Πάφος,2"]);
    expect(wholeLines(enc.encode("no newline here"), false)).toEqual({ lines: [], used: 0 });
  });

  it("refuses a file whose columns differ", () => {
    expect(headerMatches(COMPANY_HEADER.join(","), COMPANY_HEADER)).toBe(true);
    expect(headerMatches(COMPANY_HEADER.slice(1).join(","), COMPANY_HEADER)).toBe(false);
  });
});
