import { useSiteLang } from "@/lib/siteLang";
import { localizeStory } from "@/lib/localizeStory";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { pickCompanyStories, type CompanyLink, type SectionStory } from "@/lib/sectionStories";

/** Latest Cyprus-edition stories with an approved link to a directory company. */
export function useCompanyStories(exclude: string[] = [], n = 6) {
  const lang = useSiteLang();
  return useQuery({
    queryKey: ["company-stories", n, exclude.join(",")],
    select: rows => rows.map(row => ({ ...row, story: localizeStory(row.story, lang) })),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data: links } = await supabase.from("news_entity_links").select("article_id,entity_id,entity_label")
        .eq("status", "approved").eq("entity_type", "directory_company").order("created_at", { ascending: false }).limit(300);
      const l = (links ?? []) as CompanyLink[];
      if (!l.length) return [];
      const ids = [...new Set(l.map((x) => x.article_id))].slice(0, 200);
      const [{ data: stories }, { data: cos }] = await Promise.all([
        supabase.from("cna_articles").select("id,title,title_el,vertical,published_at, reading_minutes").eq("status", "published")
          .contains("edition", ["cy"]).in("id", ids).order("published_at", { ascending: false }),
        supabase.from("directory_companies").select("id,slug").in("id", [...new Set(l.map((x) => x.entity_id))].slice(0, 200)),
      ]);
      const slugs = Object.fromEntries((cos ?? []).map((c: any) => [c.id, c.slug]));
      return pickCompanyStories(l, (stories ?? []) as SectionStory[], slugs, exclude, n);
    },
  });
}
