/** Picks at most one SME tool and one Academy programme to promote inside a story. */
import type { ToolId } from "@/components/sme/BusinessTools";

export type StoryText = { title?: string | null; tags?: string[] | null; body?: string | null };
export type ProgrammeCallout = { slug: string; title_en: string; title_el: string; lessons: number; minutes: number };

/** Lesson counts/minutes mirror ACADEMY_SEED (checked by a test) so the story bundle stays small. */
export const CALLOUT_PROGRAMMES: Record<string, ProgrammeCallout> = {
  aml: { slug: "aml-compliance-basics", title_en: "AML Compliance Basics", title_el: "Βασικές αρχές συμμόρφωσης AML", lessons: 7, minutes: 48 },
  digital: { slug: "digital-financial-literacy", title_en: "Digital Financial Literacy", title_el: "Ψηφιακός οικονομικός αλφαβητισμός", lessons: 8, minutes: 49 },
  credit: { slug: "credit-and-responsible-borrowing", title_en: "Credit & Responsible Borrowing", title_el: "Πίστωση και υπεύθυνος δανεισμός", lessons: 8, minutes: 49 },
  savings: { slug: "savings-and-investment-fundamentals", title_en: "Savings & Investment Fundamentals", title_el: "Αποταμίευση και βασικές αρχές επενδύσεων", lessons: 7, minutes: 43 },
};

// Rules in priority order; first match wins. Patterns use word starts, EN + EL.
const TOOL_RULES: [ToolId, RegExp][] = [
  ["late-payment-impact", /(?<!\p{L})(late payments?|unpaid invoices?|invoic\p{L}*|payment terms|overdue|καθυστερημέν\p{L}* πληρωμ\p{L}*|τιμολόγ\p{L}*)/iu],
  ["funding-readiness", /(?<!\p{L})(loans?|lending|lenders?|interest rates?|grants?|subsid\p{L}*|funding|financing|venture capital|δάνει\p{L}*|χρηματοδότ\p{L}*|επιχορηγ\p{L}*|επιτόκι\p{L}*)/iu],
  ["cash-flow-runway", /(?<!\p{L})(cash flow|liquidity|inflation|energy prices?|electricity prices?|operating costs|ρευστότητ\p{L}*|πληθωρισμ\p{L}*|ταμειακ\p{L}*)/iu],
];
const PROGRAMME_RULES: [keyof typeof CALLOUT_PROGRAMMES, RegExp][] = [
  ["aml", /(?<!\p{L})(aml|anti-money laundering|money laundering|sanctions?|mokas|kyc|terrorist financing|ξέπλυμ\p{L}*|κυρώσε\p{L}*|ΜΟΚΑΣ)/iu],
  ["digital", /(?<!\p{L})(phishing|scams?|fraud\p{L}*|cyber\p{L}*|hackers?|ransomware|απάτ\p{L}*|ηλεκτρονικ\p{L}* εγκλήμ\p{L}*|χάκερ)/iu],
  ["credit", /(?<!\p{L})(loans?|mortgages?|borrow\p{L}*|credit|non-performing|npls?|δάνει\p{L}*|στεγαστικ\p{L}*|πίστωσ\p{L}*)/iu],
  ["savings", /(?<!\p{L})(savings|deposits?|invest\p{L}*|pension|bonds?|stock exchange|shares|αποταμίευσ\p{L}*|καταθέσ\p{L}*|επενδ\p{L}*|μετοχ\p{L}*)/iu],
];

export function pickCallouts({ title, tags, body }: StoryText): { tool?: ToolId; programme?: ProgrammeCallout } {
  // Title and tags weigh most; only the opening of the body is read to avoid passing mentions.
  const text = [title ?? "", (tags ?? []).join(" "), (body ?? "").slice(0, 1200)].join(" \n ");
  const tool = TOOL_RULES.find(([, re]) => re.test(text))?.[0];
  const key = PROGRAMME_RULES.find(([, re]) => re.test(text))?.[0];
  // Every story promotes something: stories with no topic match get the broadest tool and course.
  return { tool: tool ?? "cash-flow-runway", programme: CALLOUT_PROGRAMMES[key ?? "aml"] };
}
