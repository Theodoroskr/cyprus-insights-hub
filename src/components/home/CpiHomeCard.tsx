import { useSiteLang, uiText } from "@/lib/siteLang";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Scale, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { cpiPath, fmtScore, homeSummary, rankLabel, type CpiEdition, type CpiResult } from "@/lib/cpi";

export function CpiHomeCard() {
  const lang = useSiteLang();
  const t = (text: string) => uiText(text, lang);
  const { data } = useQuery({
    queryKey: ["cpi-home-card"],
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      const [e, r] = await Promise.all([
        supabase.from("cpi_editions").select("*").order("edition_year", { ascending: false }).limit(3),
        supabase.from("cpi_results").select("*").in("country_iso3", ["CYP", "GRC"]),
      ]);
      return homeSummary((e.data ?? []) as CpiEdition[], (r.data ?? []) as CpiResult[]);
    },
  });
  if (!data) return null;
  const { edition, cyprus, greece, change } = data;
  const changeText = change == null ? null : change === 0 ? (lang === "el" ? "αμετάβλητο σε σχέση με πέρυσι" : "unchanged on last year") : `${change > 0 ? "+" : ""}${change} ${lang === "el" ? "σε σχέση με πέρυσι" : "on last year"}`;
  return (
    <section className="container mx-auto px-4 py-8">
      <p className="gazette-head">{t("Public Integrity")}</p>
      <div className="border-b border-[hsl(var(--ink)/0.3)] pb-6 flex flex-col md:flex-row md:items-center gap-6">
        <div className="flex items-start gap-4 flex-1">
          <Scale className="h-8 w-8 text-compliance shrink-0 mt-1" />
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{t("Corruption Perceptions Index")} {edition.edition_year}</p>
            <h2 className="font-serif text-2xl font-bold text-foreground mt-1">
              {lang === "el" ? "Βαθμολογία Κύπρου" : "Cyprus scores"} {fmtScore(cyprus.score, lang)}, {rankLabel(cyprus, edition.countries_covered, lang)}
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              {changeText && <>{changeText} · </>}
              {edition.eu_avg != null && <>{lang === "el" ? "Μέσος όρος ΕΕ" : "EU average"} {edition.eu_avg}</>}
              {greece?.score != null && <> · {lang === "el" ? "Ελλάδα" : "Greece"} {greece.score}</>}
            </p>
            <p className="text-xs text-muted-foreground mt-2">{t("Source: Transparency International")}</p>
          </div>
        </div>
        <Button asChild variant="outline" className="rounded-none border-foreground uppercase tracking-widest text-[11px]">
          <Link to={cpiPath("cyprus")}>{t("See the full index")} <ArrowRight className="h-4 w-4 ml-1" /></Link>
        </Button>
      </div>
    </section>
  );
}
