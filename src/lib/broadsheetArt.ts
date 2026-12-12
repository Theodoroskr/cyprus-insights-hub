import { storyFlagArt } from "@/lib/storyFlags";
import { ownStoryImage } from "../../supabase/functions/_shared/genericImage";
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

const branded = import.meta.glob("@/assets/fallback/branded/*.jpg", { eager: true, import: "default" }) as Record<string, string>;
const HUB_OF: Record<string, string> = { fintech: "fintech", banking: "fintech", markets: "fintech", finance: "fintech", compliance: "compliance", legal: "compliance", regulation: "compliance", regtech: "regtech" };
const hubPics = (hub: string) => Object.entries(branded).filter(([p]) => p.split("/").pop()!.startsWith(hub + "-")).map(([, u]) => u);
const POOL = [finance, energy, gazette, city, ...Object.values(branded)];

export type PageImage = { src: string; illustration: boolean; flags?: boolean };

/** Pictures for one newspaper page, in display order: no picture appears twice; generated art matches the story's topic first. */
export function pageImages(stories: { id: string; image_url?: string | null; vertical?: string | null; title?: string | null; summary?: string | null }[]): Record<string, PageImage> {
  const used = new Set<string>();
  const out: Record<string, PageImage> = {};
  for (const s of stories) {
    const own = ownStoryImage(s.image_url);
    if (own && !used.has(own)) { used.add(own); out[s.id] = { src: own, illustration: false }; continue; }
    const flag = storyFlagArt(s.title, s.summary);
    if (flag && !used.has(flag)) { used.add(flag); out[s.id] = { src: flag, illustration: true, flags: true }; continue; }
    const v = (s.vertical ?? "").toLowerCase();
    const prefs = [broadsheetArt(v), ...hubPics(HUB_OF[v] ?? "business"), ...POOL];
    const src = prefs.find((p) => !used.has(p)) ?? prefs[0];
    used.add(src);
    out[s.id] = { src, illustration: true };
  }
  return out;
}
