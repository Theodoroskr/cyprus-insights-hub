// Records banner views and clicks through the trusted banner-track service.
// keepalive lets the request finish even when the click leaves the page.
import { useEffect, useRef } from "react";
import { hasAdvertisingConsent } from "./analytics";

const URL_BASE = import.meta.env.VITE_SUPABASE_URL as string;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export type BannerEvent = "impression" | "click";

let memoryVisitor: string | undefined;
/** Reuse the site's per-tab viewer id; storage-disabled browsers still work. */
export function bannerVisitor(): string {
  try {
    const saved = sessionStorage.getItem("bh_viewer");
    if (saved && /^[a-zA-Z0-9_-]{8,128}$/.test(saved)) return saved;
    const visitor = memoryVisitor ??= crypto.randomUUID();
    sessionStorage.setItem("bh_viewer", visitor);
    return visitor;
  } catch { return memoryVisitor ??= crypto.randomUUID(); }
}

export function trackBanner(id: string, kind: BannerEvent): Promise<void> {
  if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl || !hasAdvertisingConsent()) return Promise.resolve();
  return fetch(`${URL_BASE}/functions/v1/banner-track`, {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json", apikey: KEY, Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ id, kind, visitor: bannerVisitor() }),
  }).then(() => undefined, () => undefined);
}

const seen = new Set<string>();

/** Counts one view per banner, slot and page once half the banner is on screen. */
export function useBannerImpression<T extends HTMLElement>(bannerId: string | null | undefined, slot: string) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!bannerId || !el) return;
    const key = `${bannerId}:${slot}:${location.pathname}:${Math.floor(Date.now() / 3_600_000)}`;
    if (seen.has(key)) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.5) && !seen.has(key) && hasAdvertisingConsent()) {
        seen.add(key);
        trackBanner(bannerId, "impression");
        io.disconnect();
      }
    }, { threshold: 0.5 });
    const consentChanged = () => { io.unobserve(el); io.observe(el); };
    window.addEventListener("cookie_consent_change", consentChanged);
    io.observe(el);
    return () => { io.disconnect(); window.removeEventListener("cookie_consent_change", consentChanged); };
  }, [bannerId, slot]);
  return ref;
}

/** True when a click should be left to the browser (new tab, middle click, etc.). */
export function isModifiedClick(e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }) {
  return e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
}
