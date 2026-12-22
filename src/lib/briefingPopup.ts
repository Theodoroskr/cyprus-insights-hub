/** Rules for the homepage weekly-briefing pop-up: when it may appear and how long a "no thanks" lasts. */
import { CONSENT_KEY, parseConsent } from "@/lib/consent";

export const POPUP_KEY = "bh_briefing_popup";
/** Seconds on the homepage before the pop-up appears. */
export const POPUP_DELAY_MS = 15_000;
/** Days the pop-up stays away after it is closed without signing up. */
export const POPUP_SNOOZE_DAYS = 14;
export const SUBSCRIBED = "subscribed";

/**
 * `stored` is the saved pop-up state ("subscribed" or the time it was last closed),
 * `consent` the saved cookie choice: the pop-up waits until the cookie notice is answered
 * so two overlays never stack.
 */
export function shouldShowBriefingPopup(stored: string | null, consent: string | null, now: number = Date.now()): boolean {
  if (!parseConsent(consent)) return false;
  if (!stored) return true;
  if (stored === SUBSCRIBED) return false;
  const closedAt = Number(stored);
  if (!Number.isFinite(closedAt)) return true;
  return now - closedAt >= POPUP_SNOOZE_DAYS * 86_400_000;
}

const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (value: string) => { try { localStorage.setItem(POPUP_KEY, value); } catch { /* private mode */ } };

export const briefingPopupDue = () => shouldShowBriefingPopup(read(POPUP_KEY), read(CONSENT_KEY));
export const snoozeBriefingPopup = () => write(String(Date.now()));
/** Called by every briefing sign-up form, so a subscriber is never asked again. */
export const markBriefingSubscribed = () => write(SUBSCRIBED);
