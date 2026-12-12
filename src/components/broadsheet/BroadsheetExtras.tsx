import { currentHost, editionLinks } from "@/lib/networkEditions";
import { StoryMeta } from "@/components/StoryMeta";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { articlePath } from "@/lib/articleUrl";
import { isInternationalStory } from "@/lib/storyOrigin";

const rule = "font-sans text-[11px] font-bold uppercase tracking-widest border-b-2 border-[hsl(var(--ink))] mb-3 pb-1";

/** "What's News": one-line briefs in two pillars, from stories not already on the page. */
export const whatsNewsPicks = (stories: any[]) => ({
  cy: stories.filter((s) => !isInternationalStory(s)).slice(0, 6),
  intl: stories.filter(isInternationalStory).slice(0, 6),
});

export type ExtrasLabels = { whatsNews: string; pillarA: string; pillarB: string; mostRead: string };
export const EXTRAS_EN: ExtrasLabels = { whatsNews: "What's News", pillarA: "Cyprus Business & Finance", pillarB: "International", mostRead: "Most Read" };

export function WhatsNews({ stories, href = (a: any) => articlePath(a.id, a.title), labels = EXTRAS_EN }: { stories: any[]; href?: (a: any) => string; labels?: ExtrasLabels }) {
  const { cy, intl } = whatsNewsPicks(stories);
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
        {col(labels.pillarA, cy)}
        {col(labels.pillarB, intl)}
      </div>
    </section>
  );
}

/** "Most Read": numbered list from get_most_read_articles, skipping stories already on the page. */
export const useMostRead = () => useQuery({
    queryKey: ["broadsheet-most-read"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_most_read_articles", { _limit: 15 });
      if (error) throw error;
      return (data || []) as any[];
    },
    staleTime: 5 * 60_000,
  });

export function MostRead({ exclude, title = "Most Read", href = (id: string, t: string) => articlePath(id, t) }: { exclude: Set<string>; title?: string; href?: (id: string, title: string) => string }) {
  const { data = [] } = useQuery({
    queryKey: ["broadsheet-most-read"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_most_read_articles", { _limit: 15 });
      if (error) throw error;
      return (data || []) as any[];
    },
    staleTime: 5 * 60_000,
  });
  const list = data.filter((d) => !exclude.has(d.article_id)).slice(0, 5);
  if (!list.length) return null;
  return (
    <section data-testid="most-read" className="mt-8">
      <p className={rule}>{title}</p>
      <ol className="grid md:grid-cols-5 gap-4">
        {list.map((d, i) => (
          <li key={d.article_id} className="flex gap-2">
            <span className="font-serif text-3xl font-black leading-none opacity-60">{i + 1}</span>
            <Link to={href(d.article_id, d.title)} className="font-source-serif text-sm leading-snug hover:underline">{d.title}</Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Edition switch in the dateline: International, Cyprus and Greece, each at the address that serves it. */
export function EditionLinks({ current = "cy" }: { current?: "cy" | "gr" | "intl" }) {
  const el = current === "gr" && !/lang=en/.test(typeof window !== "undefined" ? window.location.search : "");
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
