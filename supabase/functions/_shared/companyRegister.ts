/**
 * Rules for reading the Registrar of Companies open data (data.gov.cy, CC BY 4.0):
 * the organisations file and the registered-office addresses file. Pure, shared with the site tests.
 */
export const REGISTER_SOURCE_SLUG = "drcor-company-register";
type RegisterFileDates = { companies_modified: string; addresses_modified: string };

/** Only skip when both official file dates match the last completed import. */
export function registerFilesUnchanged(previous: RegisterFileDates | null | undefined, current: RegisterFileDates, force = false): boolean {
  return !force && !!previous && !!current.companies_modified && !!current.addresses_modified
    && previous.companies_modified === current.companies_modified
    && previous.addresses_modified === current.addresses_modified;
}
export const REGISTER_FILES = {
  companies: "https://www.data.gov.cy/index.php/el/resource/2498/download/file",
  addresses: "https://www.data.gov.cy/index.php/el/resource/2435/download/file",
} as const;
export const COMPANY_HEADER = ["ORGANISATION_NAME", "REGISTRATION_NO", "ORGANISATION_TYPE_CODE", "ORGANISATION_TYPE", "ORGANISATION_SUB_TYPE", "NAME_STATUS_CODE", "NAME_STATUS", "REGISTRATION_DATE", "ORGANISATION_STATUS", "ORGANISATION_STATUS_DATE", "ADDRESS_SEQ_NO"];
export const ADDRESS_HEADER = ["ADDRESS_SEQ_NO", "STREET", "BUILDING", "TERRITORY"];

/** Register status → the label the directory already shows. An unlisted status is never guessed. */
export const REGISTER_STATUS: Record<string, string> = {
  "Εγγεγραμμένη": "Active",
  "Στάληκε επιστολή Υπενθύμισης": "Reminder Letter Sent",
  "Διαγραμμένη": "Dissolved",
  "Δημοσιεύτηκε η Τρίμηνη": "Quarterly Notice Published",
  "Διάλυση λόγω Ολοκλήρωσης Εκούσιας Εκκαθάρισης": "Dissolved (Voluntary Liquidation Completed)",
  "Διάλυση λόγω Ολοκλήρωσης Εκκαθάρισης": "Dissolved (Liquidation Completed)",
  "Διαλύθηκε λόγω συγχώνευσης": "Dissolved (Merger)",
  "Εκούσια Εκκαθάριση από Μετόχους": "Voluntary Liquidation by Shareholders",
  "Εκούσια Εκκαθάριση από Πιστωτές": "Voluntary Liquidation by Creditors",
  "Εκκαθάριση με Διάταγμα Δικαστηρίου": "Court-Ordered Liquidation",
  "Υπο Διαχείριση": "Under Receivership",
  "Υπο Διαχείριση & Υπο Εκκαθάριση": "Under Receivership & Liquidation",
  "Διορισμός Προσωρινού Εκκαθαριστή": "Provisional Liquidator Appointed",
  "Ευρωπαϊκή Εταιρεία": "European Company",
};
/** Only companies on the register in good or reminder standing get a new directory profile. */
export const ADDABLE_STATUSES = ["Active", "Reminder Letter Sent"];

const DISTRICTS: Record<string, string> = {
  "λευκωσία": "Nicosia", "lefkosa": "Nicosia", "nicosia": "Nicosia",
  "λεμεσός": "Limassol", "limassol": "Limassol",
  "λάρνακα": "Larnaca", "larnaca": "Larnaca",
  "πάφος": "Paphos", "κάτω πάφος": "Paphos", "paphos": "Paphos",
  "αμμόχωστος": "Famagusta", "famagusta": "Famagusta", "magusa": "Famagusta", "παραλίμνι": "Famagusta",
};
/**
 * District of a registered office, read from the end of the register's "territory" text
 * ("…, 1905, Λευκωσία, Κύπρος"). Overseas or unrecognised offices give null — never a guess.
 */
export function districtOf(territory: string | null | undefined): string | null {
  const parts = (territory ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  if (!parts.length) return null;
  const last = parts[parts.length - 1].toLowerCase();
  if (last === "κύπρος" || last === "cyprus") return parts.length > 1 ? DISTRICTS[parts[parts.length - 2].toLowerCase()] ?? null : null;
  return DISTRICTS[last] ?? null;
}

/** One CSV line → fields (quoted fields, doubled quotes). The files have no line breaks inside fields. */
export function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "", quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false; }
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

/** "20/06/1923" → "1923-06-20"; anything else → null. */
export function registerDate(v: string | null | undefined): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((v ?? "").trim());
  if (!m) return null;
  const [, d, mo, y] = m;
  if (+mo < 1 || +mo > 12 || +d < 1 || +d > 31) return null;
  return `${y}-${mo}-${d}`;
}

/**
 * Cut a byte range of the file into whole lines. Returns the lines and how many bytes they used,
 * so the next read starts on a line boundary. `last` = this range reaches the end of the file.
 */
export function wholeLines(bytes: Uint8Array, last: boolean): { lines: string[]; used: number } {
  let end = bytes.length;
  if (!last) {
    end = bytes.lastIndexOf(10) + 1;
    if (end <= 0) return { lines: [], used: 0 };
  }
  const text = new TextDecoder("utf-8").decode(bytes.subarray(0, end)).replace(/^\uFEFF/, "");
  return { lines: text.split(/\r?\n/).filter((l) => l.length > 0), used: end };
}

export function headerMatches(line: string, expected: string[]): boolean {
  const got = parseCsvLine(line).map((h) => h.trim().toUpperCase());
  return got.length === expected.length && expected.every((h, i) => got[i] === h);
}

export interface RegisterCompany {
  registration_no: string; reg_num: number; company_name: string; status: string; status_source: string;
  sub_type: string | null; registration_date: string | null; status_date: string | null; address_seq_no: string | null;
}
export type CompanyRowResult = { row: RegisterCompany } | { skip: "not_company" | "invalid" | "unknown_status" };
/** A register line → a company row. Only type C (companies, "HE" numbers): other types reuse the same numbers. */
export function companyRow(f: string[]): CompanyRowResult {
  if (f.length < COMPANY_HEADER.length) return { skip: "invalid" };
  if (f[2].trim() !== "C") return { skip: "not_company" };
  const name = f[0].replace(/\s+/g, " ").trim();
  const reg = f[1].trim();
  if (!name || !/^\d{1,9}$/.test(reg)) return { skip: "invalid" };
  const statusSource = f[8].trim();
  const status = REGISTER_STATUS[statusSource];
  if (!status) return { skip: "unknown_status" };
  return {
    row: {
      registration_no: reg, reg_num: Number(reg), company_name: name, status, status_source: statusSource,
      sub_type: f[4].trim() || null, registration_date: registerDate(f[7]), status_date: registerDate(f[9]),
      address_seq_no: f[10].trim() || null,
    },
  };
}
export function addressRow(f: string[]): { address_seq_no: string; city: string | null } | null {
  const seq = (f[0] ?? "").trim();
  if (!/^\d+$/.test(seq)) return null;
  return { address_seq_no: seq, city: districtOf(f[3]) };
}
