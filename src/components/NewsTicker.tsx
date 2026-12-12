import { articlePath } from "@/lib/articleUrl";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { uiText, useSiteLang } from "@/lib/siteLang";

/** Scrolling strip of the latest published headlines. */
export function NewsTicker() {
  const lang = useSiteLang();
  const { data } = useQuery({
    queryKey: ["news-ticker"],
    queryFn: async () => {
      const { data, error } = await supabase.from("cna_articles")
        .select("id, title, title_el").eq("status", "published").contains("edition", ["cy"])
        .order("published_at", { ascending: false }).limit(12);
      if (error) throw error;
      return data ?? [];
    },
    refetchInterval: 5 * 60 * 1000,
    staleTime: 60 * 1000,
  });
  const items = (data ?? []).map((a) => ({ ...a, shown: lang === "el" && a.title_el ? a.title_el : a.title }));
  if (items.length === 0) return null;
  return (
    <div className="bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))] border-b border-[hsl(var(--ink)/0.4)] flex items-center text-xs">
      <span className="shrink-0 bg-[hsl(var(--ink))] text-[hsl(var(--newsprint))] font-bold uppercase tracking-[0.15em] text-[10px] px-3 py-2 z-10">{uiText("Latest news", lang)}</span>
      <div className="ticker-container py-2 flex-1 group">
        <div className="ticker-content [animation-duration:90s] group-hover:[animation-play-state:paused]">
          {[...items, ...items].map((a, i) => (
            <Link key={`${a.id}-${i}`} to={articlePath(a.id, a.title) + (lang === "el" ? "?lang=el" : "")} className="inline-block px-6 font-source-serif hover:underline">
              <span className="text-secondary mr-2">•</span>{a.shown}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
