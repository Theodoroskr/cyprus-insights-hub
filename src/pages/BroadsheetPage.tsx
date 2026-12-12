import type React from "react";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useBlendedNews } from "@/hooks/useBlendedNews";
import { keyMetric } from "@/lib/storyHooks";
import { pageImages, type PageImage } from "@/lib/broadsheetArt";
import { articlePath } from "@/lib/articleUrl";
import { AdSlot } from "@/components/banners/AdSlot";
import { BroadsheetTicker } from "@/components/broadsheet/BroadsheetTicker";
import { WhatsNews, MostRead, EditionLinks, whatsNewsPicks } from "@/components/broadsheet/BroadsheetExtras";
import { StoryFollowRow } from "@/components/stories/StoryHooks";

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

function Story({ a, lead, img, href, follow }: { a: any; lead?: boolean; img?: PageImage; href: Href; follow?: boolean }) {
  const metric = keyMetric(a);
  const text = a.summary || a.what_happened || "";
  return (
    <article className="border-b border-[hsl(var(--ink)/0.25)] pb-4 mb-4 last:border-0">
      <Link to={href(a)} className="group block">
        <h2 className={`font-serif font-bold leading-tight text-[hsl(var(--ink))] group-hover:underline decoration-1 underline-offset-4 ${lead ? "text-3xl md:text-5xl" : "text-xl"}`}>{a.title}</h2>
      </Link>
      {img && (
        <figure className="mt-3">
          <img src={img.src} alt="" width={1280} height={720} className="w-full aspect-[16/9] object-cover" loading="lazy" />
          {img.illustration && <figcaption className="font-sans text-[10px] italic mt-1 opacity-70">Illustration</figcaption>}
        </figure>
      )}
      <p className={`mt-2 font-source-serif text-[hsl(var(--ink)/0.85)] leading-relaxed ${lead ? "text-lg broadsheet-dropcap" : "text-[15px] line-clamp-4"}`}>
        {text}
      </p>
      {metric && <p className="mt-2 inline-block border border-[hsl(var(--ink))] px-2 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wider">{metric}</p>}
      {follow && <div className="mt-2"><StoryFollowRow story={a} /></div>}
    </article>
  );
}

/** Newspaper front page block; used as the homepage news layout and on /broadsheet. */
export type BroadsheetSection = { key: string; label: string; match: (a: any) => boolean };
type Labels = { analysis: string; glance: string; prev: string; next: string; section: string; page: string; of: string; loading: string; empty: string; locale: string };
const EN: Labels = { analysis: "Analysis", glance: "The Day at a Glance", prev: "◂ Previous page", next: "Turn the page ▸", section: "Section", page: "Page", of: "of", loading: "{labels.loading}", empty: "{labels.empty}", locale: "en-GB" };
export const EL_LABELS: Labels = { analysis: "Ανάλυση", glance: "Η Ημέρα με μια Ματιά", prev: "◂ Προηγούμενη σελίδα", next: "Γυρίστε τη σελίδα ▸", section: "Ενότητα", page: "Σελίδα", of: "από", loading: "Στοιχειοθετούμε τη σημερινή έκδοση…", empty: "Δεν υπάρχουν ακόμη ειδήσεις.", locale: "el-GR" };

/**
 * Newspaper front page block. Cyprus homepage and /broadsheet use the blended Cyprus pool;
 * other editions (Greece) pass their own stories, sections and labels, and skip the Cyprus-only extras.
 */
export function BroadsheetEdition({ href = prototypeHref, compact, stories: own, loading, sections = SECTIONS, labels = EN, edition = "cy", topics }:
  { topics?: React.ReactNode; href?: Href; compact?: boolean; stories?: any[]; loading?: boolean; sections?: BroadsheetSection[]; labels?: Labels; edition?: "cy" | "gr" | "intl" }) {
  const blended = useBlendedNews(undefined, { cyprusMix: true, enabled: !own });
  const data = own ?? blended.data ?? [];
  const isLoading = own ? !!loading : blended.isLoading;
  const SECTIONS_ = sections;
  const cy = edition === "cy";
  const [params, setParams] = useSearchParams();
  const current = Math.max(0, SECTIONS_.findIndex((s) => s.key === params.get("section")));
  const [turning, setTurning] = useState<null | "next" | "prev">(null);
  const touchX = useRef<number | null>(null);

  const go = (i: number) => {
    if (i === current || i < 0 || i >= SECTIONS_.length || turning) return;
    setTurning(i > current ? "next" : "prev");
    window.setTimeout(() => {
      setParams({ section: SECTIONS_[i].key }, { replace: true });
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
  if (stories.length < 6) stories = [...stories, ...data.filter((a) => !stories.includes(a))].slice(0, 14);
  const [lead, ...rest] = stories;
  const mid = rest.slice(0, 4);
  const imgs = pageImages(lead ? [lead, ...mid.filter((_, i) => i % 2 === 0)] : []);
  const side = rest.slice(4, 12);
  const shown = new Set([lead, ...mid, ...side].filter(Boolean).map((a: any) => a.id));
  const leftover = data.filter((a) => !shown.has(a.id));
  const today = new Date().toLocaleDateString(labels.locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Nicosia" });

  return (
    <div className={`bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))] ${compact ? "pb-10" : "min-h-screen pb-24"}`}>
      <div className="max-w-6xl mx-auto px-4 pt-6">
        <header className="text-center border-b-4 border-double border-[hsl(var(--ink))] pb-3">
          {!compact && <>
          <p className="font-sans text-[11px] uppercase tracking-[0.3em]">Cyprus Edition · Financial & Business Intelligence</p>
          <h1 className="font-serif text-5xl md:text-7xl font-black tracking-tight my-2">BHub Network</h1>
          </>}
          <div className={`flex flex-wrap justify-between gap-2 pt-2 ${compact ? "" : "border-t border-[hsl(var(--ink))]"} font-sans text-[11px] uppercase tracking-wider`}>
            {compact ? <EditionLinks current={edition} /> : <span>Nicosia, Cyprus</span>}<span>{today}</span><span>{labels.section} {section.key.toUpperCase()} · {labels.page} {current + 1} {labels.of} {SECTIONS_.length}</span>
          </div>
        </header>
        <BroadsheetTicker />
        <nav aria-label="Sections" className="flex overflow-x-auto border-b border-[hsl(var(--ink))]">
          {SECTIONS_.map((s, i) => (
            <button key={s.key} onClick={() => go(i)} aria-current={i === current ? "page" : undefined}
              className={`flex-1 min-w-max px-3 py-2 font-sans text-xs uppercase tracking-widest border-r last:border-r-0 border-[hsl(var(--ink)/0.3)] ${i === current ? "bg-[hsl(var(--ink))] text-[hsl(var(--newsprint))]" : "hover:bg-[hsl(var(--ink)/0.06)]"}`}>
              {labels.section} {s.key.toUpperCase()}: {s.label}
            </button>
          ))}
        </nav>
        {compact && topics}

        <div className="broadsheet-stage mt-6"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => { if (touchX.current == null) return; const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 60) go(current + (dx < 0 ? 1 : -1)); touchX.current = null; }}>
          <div key={section.key} data-testid="broadsheet-page"
            className={`broadsheet-sheet relative ${turning === "next" ? "broadsheet-turn-next" : turning === "prev" ? "broadsheet-turn-prev" : "broadsheet-settle"}`}>
            {isLoading ? <p className="font-serif italic py-20 text-center">{labels.loading}</p> : !lead ? <p className="font-serif italic py-20 text-center">{labels.empty}</p> : (
              <div className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1fr)] gap-0">
                <div className="md:pr-6 md:border-r border-[hsl(var(--ink)/0.3)]"><Story a={lead} lead img={imgs[lead.id]} href={href} follow={compact} /></div>
                <div className="md:px-6 md:border-r border-[hsl(var(--ink)/0.3)]">
                  <p className="font-sans text-[11px] font-bold uppercase tracking-widest border-b-2 border-[hsl(var(--ink))] mb-3 pb-1">{labels.analysis}</p>
                  {mid.map((a, i) => <Story key={a.id} a={a} img={i % 2 === 0 ? imgs[a.id] : undefined} href={href} />)}
                </div>
                <aside className="md:pl-6">
                  <p className="font-sans text-[11px] font-bold uppercase tracking-widest border-b-2 border-[hsl(var(--ink))] mb-3 pb-1">{labels.glance}</p>
                  {compact && cy && <div className="mb-4"><AdSlot size="mrec" slotId="homepage-stories" /></div>}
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

        {compact && cy && <div className="mt-8"><AdSlot size="leaderboard" slotId="homepage-lead" /></div>}
        {compact && cy && <WhatsNews stories={leftover} />}
        {compact && cy && <MostRead exclude={new Set([...shown, ...Object.values(whatsNewsPicks(leftover)).flat().map((a: any) => a.id)])} />}
        <div className="flex items-center justify-center gap-6 mt-8 font-sans text-xs uppercase tracking-widest">
          <button onClick={() => go(current - 1)} disabled={current === 0} className="disabled:opacity-30">{labels.prev}</button>
          <span>{labels.page} {section.key.toUpperCase()}1</span>
          <button onClick={() => go(current + 1)} disabled={current === SECTIONS_.length - 1} className="disabled:opacity-30">{labels.next}</button>
        </div>
      </div>
    </div>
  );
}

export const homepageHref: Href = (a) => articlePath(a.id, a.title);

export default function BroadsheetPage() {
  return <BroadsheetEdition />;
}
