import { useSiteLang } from "@/lib/siteLang";
import { localizeStory } from "@/lib/localizeStory";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { pickPerSection, type SectionStory } from "@/lib/sectionStories";

/** Latest Cyprus-edition stories for the homepage's lower sections, no story repeated. */
export function useSectionStories(keys: { id: string; vertical: string }[], n = 2, exclude: string[] = []) {
  const verticals = [...new Set(keys.map((k) => k.vertical))];
  const lang = useSiteLang();
  return useQuery({
    queryKey: ["section-stories", keys.map((k) => `${k.id}:${k.vertical}`).join(","), n, exclude.join(",")],
    select: groups => Object.fromEntries(Object.entries(groups).map(([key, rows]) => [key, rows.map(row => localizeStory(row, lang))])),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data } = await supabase.from("cna_articles").select("id,title,title_el,vertical,published_at, reading_minutes")
        .eq("status", "published").contains("edition", ["cy"]).in("vertical", verticals as any)
        .order("published_at", { ascending: false }).limit(200);
      return pickPerSection((data ?? []) as SectionStory[], keys, n, exclude);
    },
  });
}
