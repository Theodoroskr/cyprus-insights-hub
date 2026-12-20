import { uiText, useSiteLang } from "@/lib/siteLang";
import { editionExtras } from "@/lib/editionLabels";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useBlendedNews } from "@/hooks/useBlendedNews";
import { keyMetric, storyKicker, storyMinutes } from "@/lib/storyHooks";
import { pageImages, type PageImage } from "@/lib/broadsheetArt";
import { articlePath } from "@/lib/articleUrl";
import { AdSlot } from "@/components/banners/AdSlot";
import { BroadsheetMasthead } from "@/components/broadsheet/BroadsheetMasthead";
import { WhatsNews, MostRead, whatsNewsPicks, greeceLocal, type ExtrasLabels } from "@/components/broadsheet/BroadsheetExtras";
import { StoryFollowRow, StoryExecutiveBadges } from "@/components/stories/StoryHooks";

type Href = (a: any) => string;
const prototypeHref: Href = (a) => `/broadsheet/story/${a.id}`;

/** Prototype: the day's Cyprus edition laid out as a printed broadsheet with page turns between sections. */
const SECTIONS = [
  { key: "a", label: "Front Page", match: (_: any) => true },
  { key: "b", label: "Markets & FinTech", match: (a: any) => ["fintech", "banking", "markets", "finance", "business"].includes(a.vertical) },
  { key: "c", label: "Energy & Property", match: (a: any) => ["energy", "real_estate", "realestate", "property", "tourism"].includes(a.vertical) },
  { key: "d", label: "Regulatory Gazette", match: (a: any) => ["compliance", "regtech", "regulation", "legal"].includes(a.vertical) },
];

const fmtTime = (d?: string, locale = "en-GB") => (d ? new Date(d).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Nicosia" }) : "");

function Story({ a, lead, img, href, follow, locale = "en-GB" }: { a: any; lead?: boolean; img?: PageImage; href: Href; follow?: boolean; locale?: string }) {
  const lang = useSiteLang();
  const metric = keyMetric(a);
  const kicker = storyKicker(a);
  const mins = storyMinutes(a);
  const text = a.summary || a.what_happened || "";
  return (
    <article className="border-b border-[hsl(var(--ink)/0.25)] pb-3 mb-3 last:border-0">
      <p data-testid="story-kicker" className="flex justify-between gap-2 font-sans text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--ink)/0.7)] mb-1">
        <span className="truncate">{uiText(kicker, lang)}</span>
        <span className="shrink-0">{fmtTime(a.published_at, locale)}{a.published_at ? " · " : ""}{mins ? `${mins} ${locale.startsWith("el") ? "λεπτά ανάγνωσης" : "min read"}` : ""}</span>
      </p>
      <Link to={href(a)} className="group block">
        <h2 className={`font-serif font-bold leading-tight text-[hsl(var(--ink))] group-hover:underline decoration-1 underline-offset-4 ${lead ? "text-3xl md:text-5xl" : "text-xl"}`}>{a.title}</h2>
      {img && (
        <figure className={`mt-3 ${img.flags ? "border-2 border-[hsl(var(--ink))]" : ""}`}>
          <img src={img.src} alt="" width={1280} height={720} className="w-full aspect-[16/9] object-cover" loading={lead ? "eager" : "lazy"} {...(lead ? { fetchpriority: "high" } : {})} decoding={lead ? "sync" : "async"} />
          {img.illustration && <figcaption className="font-sans text-[10px] italic mt-1 opacity-70">{uiText(img.flags ? "Flags" : "Illustration", lang)}</figcaption>}
        </figure>
      )}
      <p className={`mt-2 font-source-serif text-[hsl(var(--ink)/0.85)] leading-relaxed ${lead ? "text-lg broadsheet-dropcap" : "text-[15px] line-clamp-4"}`}>
        {text}
      </p>
      {metric && <p className="mt-2 inline-block border border-[hsl(var(--ink))] px-2 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wider">{metric}</p>}
      </Link>
      <div className="flex flex-wrap gap-1.5 mt-2"><StoryExecutiveBadges story={a} /></div>
      {follow && <div className="mt-2"><StoryFollowRow story={a} /></div>}
    </article>
  );
}

/** Newspaper front page block; used as the homepage news layout and on /broadsheet. */
export type BroadsheetSection = { key: string; label: string; match: (a: any) => boolean };
type Labels = { analysis: string; glance: string; prev: string; next: string; section: string; page: string; of: string; loading: string; empty: string; locale: string; newsroom: string };
const EN: Labels = { analysis: "Analysis", glance: "The Day at a Glance", prev: "◂ Previous page", next: "Turn the page ▸", section: "Section", page: "Page", of: "of", loading: "Setting today's edition…", empty: "No stories yet.", locale: "en-GB", newsroom: "Newsroom" };
export const EL_LABELS: Labels = { analysis: "Ανάλυση", glance: "Η Ημέρα με μια Ματιά", prev: "◂ Προηγούμενη σελίδα", next: "Γυρίστε τη σελίδα ▸", section: "Ενότητα", page: "Σελίδα", of: "από", loading: "Στοιχειοθετούμε τη σημερινή έκδοση…", empty: "Δεν υπάρχουν ακόμη ειδήσεις.", locale: "el-GR", newsroom: "Σύνταξη" };

/** Every story id the newspaper can show across all its sections, plus each section's What's News picks. */
export function editionShownIds(data: any[], sections: BroadsheetSection[], edition: "cy" | "gr" | "intl" = "cy"): string[] {
  const ids = new Set<string>();
  for (const sec of sections) {
    let st = data.filter(sec.match);
    if (st.length < 6) st = [...st, ...data.filter((a) => !st.includes(a))].slice(0, 18);
    const page = st.slice(0, 14);
    page.forEach((a) => ids.add(a.id));
    const shown = new Set(page.map((a) => a.id));
    Object.values(whatsNewsPicks(data.filter((a) => !shown.has(a.id)), edition === "gr" ? greeceLocal : undefined)).flat().forEach((a: any) => ids.add(a.id));
  }
  return [...ids];
}

/**
 * Newspaper front page block. Cyprus homepage and /broadsheet use the blended Cyprus pool;
 * other editions (Greece) pass their own stories, sections and labels, and skip the Cyprus-only extras.
 */
export function BroadsheetEdition({ href = prototypeHref, compact, stories: own, loading, sections = SECTIONS, labels: suppliedLabels, edition = "cy", topics, topBanner, onShown }:
  { onShown?: (ids: string[]) => void; topics?: React.ReactNode; topBanner?: React.ReactNode; href?: Href; compact?: boolean; stories?: any[]; loading?: boolean; sections?: BroadsheetSection[]; labels?: Labels; edition?: "cy" | "gr" | "intl" }) {
  const blended = useBlendedNews(undefined, { cyprusMix: true, enabled: !own });
  const data = own ?? blended.data ?? [];
  const isLoading = own ? !!loading : blended.isLoading;
  const siteLang = useSiteLang();
  const labels = suppliedLabels ?? (siteLang === "el" ? EL_LABELS : EN);
  const SECTIONS_ = sections.map(s => ({ ...s, label: uiText(s.label, siteLang) }));
  const shownKey = isLoading ? "" : editionShownIds(data, SECTIONS_, edition).join(",");
  useEffect(() => { if (onShown && shownKey) onShown(shownKey.split(",")); }, [shownKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Same front-page banners on every edition, each edition with its own bookable slots.
  const slots = edition === "cy" ? { stories: "homepage-stories", lead: "homepage-lead" } : { stories: `${edition === "gr" ? "greece" : "intl"}-stories`, lead: `${edition === "gr" ? "greece" : "intl"}-lead` };
  const extras: ExtrasLabels = editionExtras(edition, siteLang === "el" || labels.locale === "el-GR");
  const [params, setParams] = useSearchParams();
  const current = Math.max(0, SECTIONS_.findIndex((s) => s.key === params.get("section")));
  const [turning, setTurning] = useState<null | "next" | "prev">(null);
  const touchX = useRef<number | null>(null);

  const go = (i: number) => {
    if (i === current || i < 0 || i >= SECTIONS_.length || turning) return;
    setTurning(i > current ? "next" : "prev");
    window.setTimeout(() => {
      setParams(previous => { const next = new URLSearchParams(previous); next.set("section", SECTIONS_[i].key); return next; }, { replace: true });
      setTurning(null);
      if (!compact) window.scrollTo({ top: 0 });
    }, 320);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(current + 1); if (e.key === "ArrowLeft") go(current - 1); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const section = SECTIONS_[current];
  let stories = data.filter(section.match);
  if (stories.length < 6) stories = [...stories, ...data.filter((a) => !stories.includes(a))].slice(0, 18);
  const [lead, ...rest] = stories;
  const mid = rest.slice(0, 4);
  const imgs = pageImages(lead ? [lead, ...mid.filter((_, i) => i % 2 === 0)] : []);
  const side = rest.slice(4, 9); // owner asked for a lighter column
  // WSJ-style: smaller stories directly under the lead so its column has no empty space.
  const under = rest.slice(9, 13);
  const shown = new Set([lead, ...mid, ...side, ...under].filter(Boolean).map((a: any) => a.id));
  const leftover = data.filter((a) => !shown.has(a.id));
  const today = new Date().toLocaleDateString(labels.locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Nicosia" });

  return (
    <div className={`bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))] ${compact ? "pb-10" : "min-h-screen pb-24"}`}>
      <div className="max-w-6xl mx-auto px-4 pt-6">
        <BroadsheetMasthead sections={SECTIONS_} current={current} onGo={go} edition={edition} compact={compact} today={today} labels={labels} banner={topBanner} />
        {compact && topics}

        <div className="broadsheet-stage mt-4"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => { if (touchX.current == null) return; const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 60) go(current + (dx < 0 ? 1 : -1)); touchX.current = null; }}>
          <div key={section.key} data-testid="broadsheet-page"
            className={`broadsheet-sheet relative ${turning === "next" ? "broadsheet-turn-next" : turning === "prev" ? "broadsheet-turn-prev" : "broadsheet-settle"}`}>
            {isLoading ? <p className="font-serif italic py-20 text-center">{labels.loading}</p> : !lead ? <p className="font-serif italic py-20 text-center">{labels.empty}</p> : (
              <div className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1fr)] gap-0">
                <div className="md:pr-6 md:border-r border-[hsl(var(--ink)/0.3)]"><Story a={lead} lead img={imgs[lead.id]} href={href} follow={compact} locale={labels.locale} />
                  {under.length > 0 && (
                    <div data-testid="under-lead" className="grid sm:grid-cols-2 gap-x-6 border-t-2 border-[hsl(var(--ink))] pt-3">
                      {under.map((a) => <Story key={a.id} a={a} href={href} locale={labels.locale} />)}
                    </div>
                  )}</div>
                <div className="md:px-6 md:border-r border-[hsl(var(--ink)/0.3)]">
                  <p className="font-sans text-[11px] font-bold uppercase tracking-widest border-b-2 border-[hsl(var(--ink))] mb-3 pb-1">{labels.analysis}</p>
                  {mid.map((a, i) => <Story key={a.id} a={a} img={i % 2 === 0 ? imgs[a.id] : undefined} href={href} locale={labels.locale} />)}
                </div>
                <aside className="md:pl-6">
                  <p className="font-sans text-[11px] font-bold uppercase tracking-widest border-b-2 border-[hsl(var(--ink))] mb-3 pb-1">{labels.glance}</p>
                  {compact && <div className="mb-4"><AdSlot size="mrec" slotId={slots.stories} /></div>}
                  {side.map((a) => (
                    <Link key={a.id} to={href(a)} className="block border-b border-dotted border-[hsl(var(--ink)/0.4)] py-2 hover:underline">
                      <span className="font-sans text-[10px] font-bold tracking-wider">{fmtTime(a.published_at, labels.locale)}</span>
                      <span className="block font-source-serif text-sm leading-snug">{a.title}</span>
                    </Link>
                  ))}
                </aside>
              </div>
            )}
          </div>
        </div>

        {compact && <div className="mt-4"><AdSlot size="leaderboard" slotId={slots.lead} /></div>}
        {compact && <WhatsNews stories={leftover} href={href} labels={extras} local={edition === "gr" ? greeceLocal : undefined} />}
        {compact && <MostRead title={extras.mostRead} href={(id, t, lang) => href({ id, title: t, _lang: lang })}
          exclude={new Set([...shown, ...Object.values(whatsNewsPicks(leftover, edition === "gr" ? greeceLocal : undefined)).flat().map((a: any) => a.id)])} />}
        <div className="flex items-center justify-center gap-6 mt-8 font-sans text-xs uppercase tracking-widest">
          <button onClick={() => go(current - 1)} disabled={current === 0} className="disabled:opacity-30">{labels.prev}</button>
          <span>{labels.page} {section.key.toUpperCase()}1</span>
          <button onClick={() => go(current + 1)} disabled={current === SECTIONS_.length - 1} className="disabled:opacity-30">{labels.next}</button>
        </div>
      </div>
    </div>
  );
}

export const homepageHref: Href = (a: any) => articlePath(a.id, a.title_en ?? a.title) + (a._lang === "el" ? "?lang=el" : "");

export default function BroadsheetPage() {
  return <BroadsheetEdition />;
}
