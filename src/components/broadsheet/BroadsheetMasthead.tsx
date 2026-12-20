import { uiText, useSiteLang } from "@/lib/siteLang";
import { useEffect, useRef, type ReactNode } from "react";
import { BroadsheetTicker } from "@/components/broadsheet/BroadsheetTicker";
import { EditionLinks } from "@/components/broadsheet/BroadsheetExtras";

export type MastheadSection = { key: string; label: string };
type Props = {
  sections: MastheadSection[]; current: number; onGo: (i: number) => void;
  edition: "cy" | "gr" | "intl"; compact?: boolean; today: string;
  labels: { section: string; page: string; of: string; newsroom: string };
  /** Ad strip printed directly under the nameplate, with no gap. */
  banner?: ReactNode;
};

/** One header + section navigation for every newspaper edition (Cyprus, Greece, International). */
const EDITION_NAME = { cy: "Cyprus Edition", gr: "Έκδοση Ελλάδας", intl: "International Edition" } as const;

export function BroadsheetMasthead({ sections, current, onGo, edition, compact, today, labels, banner }: Props) {
  const lang = useSiteLang();
  const active = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { active.current?.scrollIntoView?.({ block: "nearest", inline: "center" }); }, [current]);
  const s = sections[current];
  return <>
    <header className="text-center border-b-4 border-double border-[hsl(var(--ink))] pb-3">
      <div data-testid="broadsheet-logo" className="flex flex-col items-center pt-3 pb-1">
        {compact
          ? <p className="font-serif text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none">BHub Network</p>
          : <h1 className="font-serif text-4xl sm:text-5xl md:text-7xl font-black tracking-tight leading-none my-2">BHub Network</h1>}
        <p className="font-sans text-[10px] sm:text-[11px] uppercase tracking-[0.35em] mt-2">{uiText(edition === "gr" ? "Greece Edition" : EDITION_NAME[edition], lang)}</p>
      </div>
      <div data-testid="broadsheet-dateline" className={`flex flex-col sm:flex-row sm:flex-wrap items-center sm:justify-between gap-1 sm:gap-2 pt-2 ${compact ? "" : "border-t border-[hsl(var(--ink))]"} font-sans text-[11px] uppercase tracking-wider`}>
        {compact ? <EditionLinks current={edition} /> : <span>{uiText("Nicosia, Cyprus", lang)}</span>}
        <span>{today}</span>
        <span>{labels.section} {s.key.toUpperCase()} · {labels.page} {current + 1} {labels.of} {sections.length}</span>
      </div>
    </header>
    {banner}
    <BroadsheetTicker />
    <nav aria-label={uiText("Sections", lang)} className="flex overflow-x-auto snap-x border-b border-[hsl(var(--ink))] [scrollbar-width:none]">
      {sections.map((x, i) => (
        <button key={x.key} ref={i === current ? active : undefined} onClick={() => onGo(i)} aria-current={i === current ? "page" : undefined}
          className={`snap-start flex-1 min-w-max px-3 py-2.5 md:py-2 font-sans text-[11px] md:text-xs uppercase tracking-widest border-r border-[hsl(var(--ink)/0.3)] ${i === current ? "bg-[hsl(var(--ink))] text-[hsl(var(--newsprint))]" : "hover:bg-[hsl(var(--ink)/0.06)]"}`}>
          <span className="hidden sm:inline">{labels.section} </span>{x.key.toUpperCase()}: {x.label}
        </button>
      ))}
      {compact && <a href="#newsroom" className="snap-start flex-1 min-w-max px-3 py-2.5 md:py-2 font-sans text-[11px] md:text-xs font-bold uppercase tracking-widest hover:bg-[hsl(var(--ink)/0.06)]">{labels.newsroom} ↓</a>}
    </nav>
  </>;
}
