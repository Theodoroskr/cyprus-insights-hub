import finance from "@/assets/broadsheet/finance.jpg";
import energy from "@/assets/broadsheet/energy.jpg";
import gazette from "@/assets/broadsheet/gazette.jpg";
import city from "@/assets/broadsheet/city.jpg";

/** Ink illustration for a story with no photo of its own, chosen by its vertical; always labelled as an illustration. */
export function broadsheetArt(vertical?: string | null): string {
  const v = vertical ?? "";
  if (["energy", "tourism", "real_estate", "realestate", "property"].includes(v)) return v === "energy" ? energy : city;
  if (["compliance", "regtech", "regulation", "legal"].includes(v)) return gazette;
  if (["fintech", "banking", "markets", "finance"].includes(v)) return finance;
  return city;
}
