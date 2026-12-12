import type { SiteLang } from "./siteLang";

/** Which edition to suggest (never force) to a first-time visitor, from the browser's time zone only (no IP lookup). */
export type EditionSuggestion = "cy-el" | "gr" | null;

export function editionSuggestion(timeZone: string | undefined, pathname: string, saved: SiteLang | null, dismissed: boolean): EditionSuggestion {
  if (saved || dismissed) return null;
  if (pathname !== "/" && pathname !== "/intl") return null;
  if (timeZone === "Asia/Nicosia" || timeZone === "Asia/Famagusta" || timeZone === "Europe/Nicosia") return pathname === "/" ? "cy-el" : null;
  if (timeZone === "Europe/Athens") return "gr";
  return null;
}
