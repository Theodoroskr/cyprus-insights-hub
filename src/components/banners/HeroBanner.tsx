import { useUiText } from "@/lib/siteLang";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export function HeroBanner() {
  const t = useUiText();
  const [trendingTags, setTrendingTags] = useState<string[]>([]);


  // Fetch trending tags from recent articles
  useEffect(() => {
    supabase
      .from("cna_articles")
      .select("tags")
      .eq("status", "published").contains("edition", ["cy"])
      .order("published_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (data) {
          const tagCounts: Record<string, number> = {};
          data.forEach((a) => {
            (a.tags || []).forEach((t: string) => {
              tagCounts[t] = (tagCounts[t] || 0) + 1;
            });
          });
          const sorted = Object.entries(tagCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([tag]) => tag);
          setTrendingTags(sorted);
        }
      });
  }, []);

  if (!trendingTags.length) return null;
  return (
    <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide py-2 border-b border-[hsl(var(--ink)/0.25)]">
      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] whitespace-nowrap">{t("Trending")}</span>
      {trendingTags.map((tag) => (
        <Link key={tag} to={`/search?q=${encodeURIComponent(tag)}`} rel="nofollow" className="text-xs whitespace-nowrap hover:underline">{tag}</Link>
      ))}
    </div>
  );
}
