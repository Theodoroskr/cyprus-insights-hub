/** Cookie consent tiers (EDPB: no pre-selected tracking, equal-weight choices). */
export type ConsentLevel = "essential" | "analytics" | "all";
export const CONSENT_KEY = "cookie_consent";
export const DEFAULT_LEVEL: ConsentLevel = "essential";
export const OPEN_CONSENT_EVENT = "bh:open-cookie-settings";

export function parseConsent(v: string | null): ConsentLevel | null {
  return v === "essential" || v === "analytics" || v === "all" ? v : null;
}
export const allowsAnalytics = (l: ConsentLevel | null) => l === "analytics" || l === "all";
export const allowsAdvertising = (l: ConsentLevel | null) => l === "all";

export const TIERS: { level: ConsentLevel; dot: string; en: [string, string]; el: [string, string] }[] = [
  { level: "essential", dot: "#9b94b4", en: ["Platinum", "Highest privacy. Only what the site needs to work and stay secure. No analytics, no advertising tracking."], el: ["Platinum", "Μέγιστη ιδιωτικότητα. Μόνο ό,τι χρειάζεται για να λειτουργεί και να είναι ασφαλής η σελίδα. Χωρίς στατιστικά και διαφημιστική παρακολούθηση."] },
  { level: "analytics", dot: "#c9a961", en: ["Gold", "Essential plus anonymous reading statistics, so we know which stories are useful. No advertising tracking."], el: ["Gold", "Τα απαραίτητα και ανώνυμα στατιστικά ανάγνωσης, για να ξέρουμε ποια άρθρα σας χρησιμεύουν. Χωρίς διαφημιστική παρακολούθηση."] },
  { level: "all", dot: "#a8adb3", en: ["Silver", "Everything above plus advertising and campaign measurement by partners, which helps keep our news free."], el: ["Silver", "Όλα τα παραπάνω και μέτρηση διαφημίσεων από συνεργάτες, που βοηθά να μένουν δωρεάν οι ειδήσεις μας."] },
];
