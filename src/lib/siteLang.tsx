import { HOMEPAGE_GREEK } from "./homepageGreek";
import { useEffect, useSyncExternalStore } from "react";
import { useLocation } from "react-router-dom";

/** Reading language of the whole page chrome (menu, tickers, cookie notice). */
export type SiteLang = "en" | "el";

let pinned: { path: string; lang: SiteLang } | null = null;
const subs = new Set<() => void>();

/** A page that decides its own language (e.g. a story read in Greek) pins it for its path. */
export function pinSiteLang(path: string, lang: SiteLang) {
  if (pinned?.path === path && pinned.lang === lang) return;
  pinned = { path, lang };
  subs.forEach((f) => f());
}

const PREF_KEY = "site-lang";

/** The reader's saved language choice (header EN/EL switch, or Greek after arriving from Facebook). */
export function savedSiteLang(): SiteLang | null {
  try { const v = localStorage.getItem(PREF_KEY); return v === "el" || v === "en" ? v : null; } catch { return null; }
}

export function saveSiteLang(lang: SiteLang) {
  try { localStorage.setItem(PREF_KEY, lang); } catch { /* ignore */ }
  // An explicit reader choice replaces a page's automatic language pin.
  pinned = null;
  subs.forEach((f) => f());
}

/** Facebook audiences read Greek: a first visit from Facebook with no `?lang=` and no saved choice saves Greek. */
export function defaultLangFromReferrer(referrer: string, search: string, saved: SiteLang | null): SiteLang | null {
  if (saved) return null;
  const v = new URLSearchParams(search).get("lang");
  if (v === "el" || v === "en") return null;
  try { return /(^|\.)(facebook\.com|fb\.com|fb\.me)$/.test(new URL(referrer).hostname) ? "el" : null; } catch { return null; }
}

/** Run once at start-up. */
export function applyReferrerLang() {
  if (typeof window === "undefined") return;
  const l = defaultLangFromReferrer(document.referrer, window.location.search, savedSiteLang());
  if (l) saveSiteLang(l);
}

/** Language from the address: `?lang=` wins, then the reader's saved choice; Greece pages default to Greek. */
export function siteLangFromLocation(pathname: string, search: string, host = typeof window !== "undefined" ? window.location.hostname : "", saved: SiteLang | null = null): SiteLang {
  const v = new URLSearchParams(search).get("lang");
  if (v === "el" || v === "en") return v;
  if (saved) return saved;
  const greece = pathname === "/greece" || pathname.startsWith("/greece/") || /(^|\.)businesshub\.gr$/.test(host);
  return greece ? "el" : "en";
}

export function useSiteLang(): SiteLang {
  const { pathname, search } = useLocation();
  const p = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => pinned, () => pinned);
  const saved = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, savedSiteLang, () => null);
  if (p && p.path === pathname) return p.lang;
  return siteLangFromLocation(pathname, search, undefined, saved);
}

const EL: Record<string, string> = {
  ...HOMEPAGE_GREEK,
  "Jobs": "Θέσεις εργασίας", "Jobs in Greece": "Θέσεις εργασίας στην Ελλάδα",
  "All news": "Όλες οι ειδήσεις", "Directory": "Κατάλογος", "Business Directory": "Επιχειρηματικός κατάλογος",
  "Tourism: Nicosia City & Countryside": "Τουρισμός: Λευκωσία & ύπαιθρος", "Nicosia City & Countryside": "Λευκωσία & ύπαιθρος",
  "Conference Venues": "Χώροι συνεδρίων", "Funding": "Χρηματοδότηση", "Economy": "Οικονομία", "Trade": "Εμπόριο",
  "Real Estate": "Ακίνητα", "Compliance": "Συμμόρφωση", "Energy": "Ενέργεια", "Academy": "Ακαδημία",
  "News": "Ειδήσεις", "Company Announcements": "Εταιρικές ανακοινώσεις", "Energy news": "Ειδήσεις ενέργειας",
  "Greece": "Ελλάδα", "Interviews": "Συνεντεύξεις", "Data & rankings": "Δεδομένα & κατατάξεις",
  "Cyprus Rankings": "Κατατάξεις Κύπρου", "Tourism statistics": "Στατιστικά τουρισμού",
  "Corruption perceptions": "Αντίληψη διαφθοράς", "Open data sources": "Πηγές ανοικτών δεδομένων",
  "CySEC-licensed firms": "Αδειοδοτημένες εταιρείες ΕΚΚ", "Who's Who": "Ποιος είναι ποιος", "Hubs": "Ενότητες",
  "Guides & tools": "Οδηγοί & εργαλεία", "Financial Literacy": "Χρηματοοικονομικός αλφαβητισμός",
  "Funding & Subsidies": "Χρηματοδοτήσεις & επιδοτήσεις", "SME Toolkit": "Εργαλεία ΜμΕ", "Resource Hub": "Κέντρο πόρων",
  "Markets": "Αγορές", "All markets": "Όλες οι αγορές", "Cyprus edition": "Έκδοση Κύπρου", "Greece edition": "Έκδοση Ελλάδας",
  "Greece–Cyprus comparison": "Σύγκριση Ελλάδας–Κύπρου", "Companies & Investment": "Εταιρείες & επενδύσεις", "Data": "Δεδομένα",
  "Menu": "Μενού", "Sign In": "Σύνδεση", "Sign out": "Αποσύνδεση", "My account": "Ο λογαριασμός μου",
  "All sections": "Όλες οι ενότητες", "Close search": "Κλείσιμο αναζήτησης", "Main sections": "Κύριες ενότητες", "Site header": "Κεφαλίδα ιστότοπου", "Search": "Αναζήτηση", "Editorial dashboard": "Πίνακας σύνταξης",
  "Search news, people, grants...": "Αναζήτηση ειδήσεων, προσώπων, επιχορηγήσεων...",
  "Search news, companies, grants…": "Αναζήτηση ειδήσεων, εταιρειών, επιχορηγήσεων…",
  "Open menu with all sections": "Άνοιγμα μενού με όλες τις ενότητες", "Latest news": "Τελευταία νέα",
};

/** Greek wording of a fixed interface label; unknown labels (brand names) stay as they are. */
export function uiText(label: string, lang: SiteLang): string {
  return lang === "el" ? EL[label] ?? label.split(" · ").map(part => EL[part] ?? part).join(" · ") : label;
}

/** Rendered by a page that knows its own reading language, so the menu, tickers and cookie notice follow it. */
export function PinSiteLang({ lang }: { lang: SiteLang }) {
  const { pathname } = useLocation();
  useEffect(() => { pinSiteLang(pathname, lang); }, [pathname, lang]);
  return null;
}

/** Translate fixed interface copy using the current reading language. */
export function useUiText() {
  const lang = useSiteLang();
  return (label: string) => uiText(label, lang);
}
