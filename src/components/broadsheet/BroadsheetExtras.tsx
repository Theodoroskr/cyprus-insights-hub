import { useSiteLang } from "@/lib/siteLang";
import { localizeStory } from "@/lib/localizeStory";
import { currentHost, editionLinks } from "@/lib/networkEditions";
import { StoryMeta } from "@/components/StoryMeta";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { articlePath } from "@/lib/articleUrl";
import { isInternationalStory } from "@/lib/storyOrigin";

const rule = "font-sans text-[11px] font-bold uppercase tracking-widest border-b-2 border-[hsl(var(--ink))] mb-3 pb-1";

/** "What's News": one-line briefs in two pillars, from stories not already on the page. */
// `local` decides the first pillar; by default it is Cyprus (not international) stories.
// When one pillar has nothing, the other takes up to 8 and fills both columns.
export const whatsNewsPicks = (stories: any[], local: (s: any) => boolean = (s) => !isInternationalStory(s)) => {
  const cy = stories.filter(local), intl = stories.filter((s) => !local(s));
  return { cy: cy.slice(0, intl.length ? 4 : 8), intl: intl.slice(0, cy.length ? 4 : 8) };
};
/** Greece edition: Greece-edition and Cyprus stories go in "Ελλάδα & Κύπρος". */
export const greeceLocal = (s: any) => (s.edition ?? []).includes("gr") || !!s.gr_section || !isInternationalStory(s);

export type ExtrasLabels = { whatsNews: string; pillarA: string; pillarB: string; mostRead: string };
export const EXTRAS_EN: ExtrasLabels = { whatsNews: "What's News", pillarA: "Cyprus Business & Finance", pillarB: "International", mostRead: "Most Read" };

export function WhatsNews({ stories, href = (a: any) => articlePath(a.id, a.title), labels = EXTRAS_EN, local }: { stories: any[]; href?: (a: any) => string; labels?: ExtrasLabels; local?: (s: any) => boolean }) {
  const { cy, intl } = whatsNewsPicks(stories, local);
  if (!cy.length && !intl.length) return null;
  const col = (title: string, list: any[]) => (
    <div>
      <p className={rule}>{title}</p>
      <ul>
        {list.map((a) => (
          <li key={a.id} className="border-b border-dotted border-[hsl(var(--ink)/0.4)] py-2">
            <Link to={href(a)} className="hover:underline">
              <StoryMeta story={a} /><span className="font-serif font-bold text-[15px] leading-snug">{a.title}</span>
              {a.summary && <span className="block font-source-serif text-sm text-[hsl(var(--ink)/0.8)] line-clamp-2 mt-0.5">{a.summary}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <section data-testid="whats-news" className="mt-8 border-t-4 border-double border-[hsl(var(--ink))] pt-4">
      <h2 className="font-serif text-2xl font-black mb-4">{labels.whatsNews}</h2>
      <div className="grid md:grid-cols-2 gap-8">
        {/* One pillar empty (e.g. Greece has no International stories left): the other fills both columns. */}
        {cy.length && intl.length ? <>{col(labels.pillarA, cy)}{col(labels.pillarB, intl)}</>
          : (() => { const one = cy.length ? cy : intl, h = Math.ceil(one.length / 2);
              return <>{col(cy.length ? labels.pillarA : labels.pillarB, one.slice(0, h))}{col("\u00a0", one.slice(h))}</>; })()}
      </div>
    </section>
  );
}

/** "Most Read": numbered list from get_most_read_articles, skipping stories already on the page. */
export const useMostRead = () => {
  const lang = useSiteLang();
  return useQuery({
    queryKey: ["broadsheet-most-read"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_most_read_articles", { _limit: 15 });
      if (error) throw error;
      const rows = data || [];
      if (!rows.length) return [];
      const { data: stories, error: storyError } = await supabase.from("cna_articles")
        .select("id,title,title_el").eq("status", "published").in("id", rows.map(r => r.article_id));
      if (storyError) throw storyError;
      const byId = new Map((stories || []).map(s => [s.id, s]));
      return rows.map(r => ({ ...r, title_el: byId.get(r.article_id)?.title_el ?? null }));
    },
    select: rows => rows.map(r => localizeStory(r, lang)),
    staleTime: 5 * 60_000,
  });
};

export function MostRead({ exclude, title = "Most Read", href = (id, t, lang) => articlePath(id, t) + (lang === "el" ? "?lang=el" : "") }: { exclude: Set<string>; title?: string; href?: (id: string, title: string, lang?: "en" | "el") => string }) {
  const { data = [] } = useMostRead();
  const list = data.filter((d) => !exclude.has(d.article_id)).slice(0, 5);
  if (!list.length) return null;
  return (
    <section data-testid="most-read" className="mt-8">
      <p className={rule}>{title}</p>
      <ol className="grid md:grid-cols-5 gap-4">
        {list.map((d, i) => (
          <li key={d.article_id} className="flex gap-2">
            <span className="font-serif text-3xl font-black leading-none opacity-60">{i + 1}</span>
            <Link to={href(d.article_id, d.title_en, d._lang)} className="font-source-serif text-sm leading-snug hover:underline">{d.title}</Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Edition switch in the dateline: International, Cyprus and Greece, each at the address that serves it. */
export function EditionLinks({ current = "cy" }: { current?: "cy" | "gr" | "intl" }) {
  const el = useSiteLang() === "el";
  const links = editionLinks(el ? "el" : "en", currentHost(), undefined, current);
  const word = el ? "Έκδοση" : "Edition";
  return (
    <span className="flex gap-3">
      {links.map((l) => {
        const text = el ? `${word} ${l.label}` : `${l.label} ${word}`;
        if (l.key === current) return <span key={l.key} className="font-bold underline underline-offset-2">{text}</span>;
        return l.external ? <a key={l.key} href={l.href} className="hover:underline">{text}</a>
          : <Link key={l.key} to={l.href} className="hover:underline">{text}</Link>;
      })}
    </span>
  );
}
