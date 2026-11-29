import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { latestOf, prettyPeriod, type EconObs } from "@/lib/econMetrics";
import type { Lang } from "@/lib/barometer";

const CODES = ["cpi_yoy", "gdp_real_yoy", "unemployment_rate", "youth_unemployment_rate"];

type Dict = {
  h: string; sub: string; src: string; more: string;
  cpi_yoy: string; gdp_real_yoy: string; unemployment_rate: string; youth_unemployment_rate: string;
  exp: Record<(typeof CODES)[number], string>;
};

const L: Record<Lang, Dict> = {
  en: {
    h: "Cyprus in Numbers", sub: "Latest official figures, updated automatically from CYSTAT.", src: "Source: CYSTAT", more: "Explore Cyprus in Numbers",
    cpi_yoy: "Inflation (CPI, year on year)", gdp_real_yoy: "Real GDP growth (year on year)", unemployment_rate: "Unemployment rate", youth_unemployment_rate: "Youth unemployment (15–24)",
    exp: {
      cpi_yoy: "How much more a basket of everyday goods costs than the same month last year. When it rises, money buys less.",
      gdp_real_yoy: "Growth in what the economy produces once price rises are removed — the usual measure of whether the economy is expanding.",
      unemployment_rate: "People aged 15+ without work who are actively looking, as a share of everyone working or looking.",
      youth_unemployment_rate: "The same measure for people aged 15–24. It usually sits above the overall rate.",
    },
  },
  el: {
    h: "Η Κύπρος σε Δείκτες", sub: "Τα πιο πρόσφατα επίσημα στοιχεία, με αυτόματη ενημέρωση από τη ΣΤΑΤΥΣ.", src: "Πηγή: ΣΤΑΤΥΣ", more: "Δείτε την Κύπρο σε Δείκτες",
    cpi_yoy: "Πληθωρισμός (ΔΤΚ, ετήσια μεταβολή)", gdp_real_yoy: "Πραγματική ανάπτυξη ΑΕΠ (ετήσια)", unemployment_rate: "Ποσοστό ανεργίας", youth_unemployment_rate: "Ανεργία νέων (15–24)",
    exp: {
      cpi_yoy: "Πόσο ακριβότερο κοστίζει ένα καλάθι καθημερινών αγαθών σε σχέση με τον ίδιο μήνα πέρυσι. Όταν ανεβαίνει, τα χρήματα αγοράζουν λιγότερα.",
      gdp_real_yoy: "Η αύξηση της παραγωγής της οικονομίας αφού αφαιρεθούν οι ανατιμήσεις — ο βασικός δείκτης που δείχνει αν η οικονομία επεκτείνεται.",
      unemployment_rate: "Τα άτομα 15+ που δεν έχουν δουλειά και ψάχνουν ενεργά, ως ποσοστό όσων εργάζονται ή ψάχνουν.",
      youth_unemployment_rate: "Ο ίδιος δείκτης για τα άτομα 15–24. Συνήθως βρίσκεται πάνω από το γενικό ποσοστό.",
    },
  },
};

export function CyprusInNumbers({ lang }: { lang: Lang }) {
  const t = L[lang];
  const { data = [] } = useQuery({
    queryKey: ["barometer-econ"], staleTime: 3600_000,
    queryFn: async (): Promise<EconObs[]> => {
      const { data } = await supabase.from("econ_indicators").select("series_code, period_date, period_label, value")
        .eq("status", "published").in("series_code", CODES).not("value", "is", null)
        .order("period_date", { ascending: false }).limit(200);
      return (data ?? []).map((r) => ({ ...r, value: r.value == null ? null : Number(r.value) }));
    },
  });
  const cards = CODES.map((c) => ({ c, o: latestOf(data, c) })).filter((x) => x.o);
  if (!cards.length) return null;
  const period = (p: string) => lang === "el" ? p.replace(/^(\d{4})M(\d{2})$/, "$2/$1").replace(/^(\d{4})Q([1-4])$/, "Τ$2 $1") : prettyPeriod(p);
  const fmt = (v: number, sign: boolean) => `${sign && v > 0 ? "+" : ""}${v.toFixed(1).replace(".", lang === "el" ? "," : ".")}%`;
  return (
    <section className="space-y-3" aria-labelledby="cin-h">
      <div><h2 id="cin-h" className="font-serif text-2xl font-semibold">{t.h}</h2><p className="text-sm text-muted-foreground">{t.sub}</p></div>
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        {cards.map(({ c, o }) => (
          <div key={c} className="border rounded-md p-4 bg-card flex flex-col">
            <div className="text-xs text-muted-foreground">{t[c]}</div>
            <div className="text-2xl font-bold mt-1">{fmt(o!.value, c.startsWith("cpi") || c.startsWith("gdp"))}</div>
            <div className="text-xs text-muted-foreground mt-1">{period(o!.period_label)} · {t.src}</div>
            <p className="text-xs text-muted-foreground leading-snug border-t mt-2 pt-2">{t.exp[c]}</p>
          </div>
        ))}
      </div>
      <Link to="/economy" className="text-primary underline text-sm font-semibold">{t.more} →</Link>
    </section>
  );
}
