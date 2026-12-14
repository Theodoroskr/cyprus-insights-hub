import { CONSENT_KEY, allowsAdvertising, allowsAnalytics, parseConsent } from "./consent";

/** Analytics allowed (Gold or Silver). Call before loading tracking scripts. */
export function hasAnalyticsConsent(): boolean {
  return allowsAnalytics(parseConsent(localStorage.getItem(CONSENT_KEY)));
}

/** Advertising/partner tracking allowed (Silver only). */
export function hasAdvertisingConsent(): boolean {
  return allowsAdvertising(parseConsent(localStorage.getItem(CONSENT_KEY)));
}

/** Listen for consent changes. Returns an unsubscribe function. */
export function onConsentChange(cb: (level: string) => void): () => void {
  const handler = (e: Event) => cb((e as CustomEvent).detail?.level);
  window.addEventListener("cookie_consent_change", handler);
  return () => window.removeEventListener("cookie_consent_change", handler);
}
