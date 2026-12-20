import { useUiText } from "@/lib/siteLang";
import { useEffect, useState } from "react";
import { StoryMeta } from "@/components/StoryMeta";
import { Link } from "react-router-dom";
import { Building2, Users, ArrowRight, Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useCompanyStories } from "@/hooks/useCompanyStories";
import { articlePath } from "@/lib/articleUrl";

export function DirectoryPreview({ exclude = [] }: { exclude?: string[] }) {
  const t = useUiText();
  const { data: stories = [] } = useCompanyStories(exclude);
  const [allPeople, setPeople] = useState<any[]>([]);
  // Who's Who hidden on the homepage for everyone until it is populated.
  const showPeople = false;
  const people = showPeople ? allPeople : [];

  useEffect(() => {
    if (!showPeople) return;
    supabase.from("people").select("id, name, slug, photo, title, is_whoiswho").eq("is_whoiswho", true).limit(4)
      .then((p) => { if (p.data) setPeople(p.data); });
  }, []);

  return (
    <section className="section-rule section-rule-thick">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="gazette-head">
          <span>{t("Business Index")}</span>
          <Link to="/directory" className="ml-auto inline-flex items-center gap-1 hover:underline">
            {t("Explore Directory")} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <p className="font-source-serif italic text-sm text-muted-foreground mb-6">
          {t("Find companies, discover people, and unlock business insights across Cyprus.")}
        </p>

        {/* Search CTA */}
        <Link to="/search" className="block mb-8">
          <div className="flex items-center gap-3 border-y border-[hsl(var(--ink))] py-3 cursor-pointer">
            <Search className="h-5 w-5 text-muted-foreground" />
            <span className="font-source-serif italic text-muted-foreground">{t("Search companies, people, news, interviews…")}</span>
            <Button size="sm" className="ml-auto bg-foreground text-background hover:bg-foreground/90 rounded-none px-5 uppercase tracking-widest text-[11px]">{t("Search")}</Button>
          </div>
        </Link>

        {/* Companies in the news: each row opens the company's latest story */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-4 w-4" />
            <h3 className="font-serif font-bold text-foreground">{t("Companies in the news")}</h3>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-6" data-testid="company-stories">
            {stories.map((c) => (
              <div key={c.story.id} className="py-3 border-b border-dotted border-[hsl(var(--ink)/0.4)]">
                <span className="block font-sans text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{c.company}</span>
                <Link to={articlePath(c.story.id, c.story.title_en ?? c.story.title) + (c.story._lang === "el" ? "?lang=el" : "")} className="block font-serif font-bold text-sm leading-snug hover:underline mt-0.5">{c.story.title}</Link>
                <StoryMeta story={c.story} className="mt-1" />
                {c.companySlug && <Link to={`/directory/company/${c.companySlug}`} className="inline-block mt-1 text-[11px] text-muted-foreground hover:underline">{t("Company profile →")}</Link>}
              </div>
            ))}
          </div>
        </div>

        {/* Who's Who */}
        {showPeople && <div className="mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-4 w-4 text-secondary" />
            <h3 className="font-serif font-bold text-foreground">Who's Who</h3>
            <Link to="/whoiswho" className="ml-auto text-xs text-secondary hover:underline">View All</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {people.map((p) => (
              <Link
                key={p.id}
                to={`/whoiswho/${p.slug}`}
                className="group flex flex-col items-center text-center p-4 border border-border rounded-lg bg-card hover:shadow-md hover:border-secondary/30 transition-all"
              >
                <img src={p.photo || "/placeholder.svg"} alt={p.name} className="w-14 h-14 rounded-full object-cover border-2 border-secondary/20 mb-2" />
                <p className="font-semibold text-sm text-foreground group-hover:text-secondary transition-colors">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.title}</p>
              </Link>
            ))}
          </div>
        </div>}

        {/* Browse CTA */}
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/directory"><Button variant="outline" className="gap-2 rounded-none border-foreground uppercase tracking-widest text-[11px]"><Building2 className="h-4 w-4" /> {t("Browse Directory")}</Button></Link>
          <Link to="/news"><Button variant="ghost" className="gap-2 uppercase tracking-widest text-[11px]">{t("Latest News")} <ArrowRight className="h-4 w-4" /></Button></Link>
          <Link to="/interviews"><Button variant="ghost" className="gap-2 uppercase tracking-widest text-[11px]">{t("Interviews")} <ArrowRight className="h-4 w-4" /></Button></Link>
        </div>
      </div>
    </section>
  );
}
