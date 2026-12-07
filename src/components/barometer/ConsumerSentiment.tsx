import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Lang } from "@/lib/barometer";

// stat_datasets is not publicly readable, so the two survey series are referenced by id.
const SERIES = [
  { id: "b0090762-6160-4429-9bb7-1092cd22c389", key: "cc" },
  { id: "93a25292-3013-4227-aa66-0a23233ca7e2", key: "esi" },
] as const;

const L = {
  en: {
    h: "Consumer sentiment", sub: "Official monthly EU survey of Cypriot households and businesses, updated automatically.",
    cc: "Consumer confidence", esi: "Economic sentiment", eu: "EU", prev: "previous month",
    ccExp: "Balance of optimistic minus pessimistic answers. Below zero means more households expect things to get worse.",
    esiExp: "Business and consumer answers combined. 100 is the long-term average; above 100 is better than usual.",
    src: "Source: European Commission Business & Consumer Survey via Eurostat",
  },
  el: {
    h: "Καταναλωτικό κλίμα", sub: "Επίσημη μηνιαία έρευνα της ΕΕ σε νοικοκυριά και επιχειρήσεις της Κύπρου, με αυτόματη ενημέρωση.",
    cc: "Καταναλωτική εμπιστοσύνη", esi: "Δείκτης οικονομικού κλίματος", eu: "ΕΕ", prev: "προηγούμενος μήνας",
    ccExp: "Η διαφορά αισιόδοξων μείον απαισιόδοξων απαντήσεων. Κάτω από το μηδέν σημαίνει ότι περισσότερα νοικοκυριά περιμένουν χειροτέρευση.",
    esiExp: "Συνδυάζει απαντήσεις επιχειρήσεων και καταναλωτών. Το 100 είναι ο μακροχρόνιος μέσος όρος· πάνω από 100 είναι καλύτερα από το σύνηθες.",
    src: "Πηγή: Έρευνα Επιχειρήσεων & Καταναλωτών της Ευρωπαϊκής Επιτροπής μέσω Eurostat",
  },
};

type Obs = { dataset_id: string; geo: string; period: string; value: number | null };

export function ConsumerSentiment({ lang }: { lang: Lang }) {
  const t = L[lang];
  const { data = [] } = useQuery({
    queryKey: ["barometer-sentiment"], staleTime: 3600_000,
    queryFn: async (): Promise<Obs[]> => (await supabase.from("stat_observations").select("dataset_id, geo, period, value")
      .in("dataset_id", SERIES.map((s) => s.id)).in("geo", ["CY", "EU27_2020"]).not("value", "is", null)
      .order("period", { ascending: false }).limit(40)).data as Obs[] ?? [],
  });
  const nf = (v: number) => v.toLocaleString(lang === "el" ? "el-GR" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const month = (p: string) => new Date(`${p}-01`).toLocaleDateString(lang === "el" ? "el-GR" : "en-GB", { month: "long", year: "numeric" });
  const cards = SERIES.map((s) => {
    const cy = data.filter((o) => o.dataset_id === s.id && o.geo === "CY");
    const eu = data.find((o) => o.dataset_id === s.id && o.geo === "EU27_2020" && o.period === cy[0]?.period);
    return { ...s, now: cy[0], prev: cy[1], eu };
  }).filter((c) => c.now);
  if (!cards.length) return null;
  return (
    <section className="space-y-3" aria-labelledby="sent-h">
      <div><h2 id="sent-h" className="font-serif text-2xl font-semibold">{t.h}</h2><p className="text-sm text-muted-foreground">{t.sub}</p></div>
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((c) => {
          const v = Number(c.now!.value), d = c.prev ? v - Number(c.prev.value) : null;
          return (
            <div key={c.key} className="border rounded-md p-4 bg-card">
              <div className="text-xs text-muted-foreground">{t[c.key]}</div>
              <div className="text-2xl font-bold mt-1">{nf(v)}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {month(c.now!.period)}
                {d != null && <> · <span className={d >= 0 ? "text-emerald-700" : "text-red-700"}>{d >= 0 ? "▲" : "▼"} {nf(Math.abs(d))}</span> {t.prev}</>}
                {c.eu && <> · {t.eu} {nf(Number(c.eu.value))}</>}
              </div>
              <p className="text-xs text-muted-foreground leading-snug border-t mt-2 pt-2">{c.key === "cc" ? t.ccExp : t.esiExp}</p>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground">{t.src}</p>
    </section>
  );
}
