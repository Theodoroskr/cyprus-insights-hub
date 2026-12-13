import type { Lang } from "@/lib/opportunities";
export type NoticeSource = "ted" | "espa" | "worldbank" | "ebrd";
export const NOTICE_SOURCES: Record<NoticeSource, { name: Record<Lang, string>; note: Record<Lang, string> }> = {
  ted: { name: { en: "TED", el: "TED" }, note: { en: "EU-wide tenders by Greek public buyers, from the official TED register.", el: "Διαγωνισμοί ελληνικών αναθετουσών αρχών στο επίσημο μητρώο TED της ΕΕ." } },
  espa: { name: { en: "ΕΣΠΑ", el: "ΕΣΠΑ" }, note: { en: "ΕΣΠΑ calls added by our editors from espa.gr.", el: "Προσκλήσεις ΕΣΠΑ που καταχωρίζει η σύνταξη από το espa.gr." } },
  worldbank: { name: { en: "World Bank", el: "Παγκόσμια Τράπεζα" }, note: { en: "Open procurement notices in World Bank-financed projects worldwide (English notices).", el: "Ανοιχτές προκηρύξεις σε έργα της Παγκόσμιας Τράπεζας διεθνώς (στα αγγλικά)." } },
  ebrd: { name: { en: "EBRD", el: "EBRD" }, note: { en: "EBRD project procurement added by our editors from ECEPP.", el: "Προμήθειες έργων EBRD που καταχωρίζει η σύνταξη από το ECEPP." } },
};
export const noticeSource = (v: string | null): NoticeSource | null => (v && v in NOTICE_SOURCES ? (v as NoticeSource) : null);
