/** Parsers for official tender feeds shown on the Greece funding page (TED, World Bank). Pure: no network. */
export type NoticeRow = {
  source: "ted" | "worldbank"; reference: string; title: string; title_en: string | null; title_el: string | null;
  buyer: string | null; country: string | null; notice_type: string | null; published_at: string | null;
  deadline_at: string | null; value_eur: number | null; currency: string | null; cpv_codes: string[]; official_url: string;
};

/** TED dates look like "2029-08-31+03:00" (date with offset); keep end of that day, Athens time when no offset. */
export function tedDeadline(v: unknown): string | null {
  const list = (Array.isArray(v) ? v : [v]).filter((x): x is string => typeof x === "string" && /^\d{4}-\d{2}-\d{2}/.test(x)).sort();
  if (!list.length) return null;
  // Earliest lot still open; a notice whose lots have all closed keeps its last date.
  const today = new Date().toISOString().slice(0, 10);
  const s = list.find((x) => x.slice(0, 10) >= today) ?? list[list.length - 1]; const off = s.slice(10) || "+02:00";
  const d = new Date(`${s.slice(0, 10)}T23:59:00${/^[+-]\d{2}:\d{2}$/.test(off) ? off : "Z"}`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

const first = (v: unknown): string | null => (Array.isArray(v) ? (v.find((x) => typeof x === "string") ?? null) : typeof v === "string" ? v : null);

// deno-lint-ignore no-explicit-any
export function mapTed(n: any): NoticeRow | null {
  const ref = n?.["publication-number"]; const t = n?.["notice-title"] ?? {};
  const el = typeof t.ell === "string" ? t.ell : null; const en = typeof t.eng === "string" ? t.eng : null;
  if (!ref || !(el || en)) return null;
  const buyer = n?.["buyer-name"] ?? {};
  const values = (Array.isArray(n?.["estimated-value-lot"]) ? n["estimated-value-lot"] : []).map(Number).filter((x: number) => Number.isFinite(x) && x > 0);
  const cur = first(n?.["estimated-value-cur-lot"]);
  return {
    source: "ted", reference: String(ref), title: el ?? en!, title_el: el, title_en: en,
    buyer: first(buyer.ell) ?? first(buyer.eng) ?? first(Object.values(buyer)[0]), country: "GR", notice_type: n?.["notice-type"] ?? null,
    published_at: first(n?.["publication-date"])?.slice(0, 10) ?? null, deadline_at: tedDeadline(n?.["deadline-receipt-tender-date-lot"]),
    // Only euro totals are stored; other currencies stay blank rather than converted.
    value_eur: cur === "EUR" && values.length ? values.reduce((a: number, b: number) => a + b, 0) : null, currency: cur,
    cpv_codes: [...new Set<string>((n?.["classification-cpv"] ?? []).map(String))].slice(0, 8),
    official_url: `https://ted.europa.eu/en/notice/-/detail/${ref}`,
  };
}

const MON: Record<string, string> = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
/** "12-Dec-2026" → "2026-12-12". */
export function wbDate(s: unknown): string | null {
  const m = typeof s === "string" ? s.match(/^(\d{1,2})-([A-Z][a-z]{2})-(\d{4})$/) : null;
  return m && MON[m[2]] ? `${m[3]}-${MON[m[2]]}-${m[1].padStart(2, "0")}` : null;
}

// deno-lint-ignore no-explicit-any
export function mapWorldBank(n: any): NoticeRow | null {
  if (!n?.id || !n?.bid_description || n.notice_status !== "Published" || !n.submission_deadline_date) return null;
  const t = String(n.submission_deadline_time ?? "").match(/^(\d{1,2}):(\d{2})/);
  const deadline = new Date(`${String(n.submission_deadline_date).slice(0, 10)}T${t ? `${t[1].padStart(2, "0")}:${t[2]}` : "23:59"}:00Z`);
  const title = String(n.bid_description).replace(/\s+/g, " ").trim().slice(0, 400);
  return {
    source: "worldbank", reference: String(n.id), title, title_en: n.notice_lang_name === "English" ? title : null, title_el: null,
    buyer: n.contact_organization ?? null, country: n.project_ctry_name ?? null, notice_type: n.notice_type ?? null,
    published_at: wbDate(n.noticedate), deadline_at: Number.isNaN(deadline.getTime()) ? null : deadline.toISOString(),
    value_eur: null, currency: null, cpv_codes: [],
    official_url: `https://projects.worldbank.org/en/projects-operations/procurement-detail/${n.id}`,
  };
}
