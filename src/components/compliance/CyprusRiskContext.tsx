import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { CyprusInNumbers } from "@/components/barometer/CyprusInNumbers";
import { ConsumerSentiment } from "@/components/barometer/ConsumerSentiment";
import type { Lang } from "@/lib/barometer";

const T = {
  en: {
    h: "Cyprus property market", hpti: "House price to income (2015 = 100)", hptiSrc: "Eurostat",
    sales: "Property sales contracts", salesSrc: "Department of Lands and Surveys", more: "Explore real estate figures",
    bh: "Public Opinion Barometer", bs: "Business Hub's survey of what Cyprus residents think about prices, jobs and the economy. Results appear here once a survey is verified and published.",
    bl: "Open the Barometer",
  },
  el: {
    h: "Αγορά ακινήτων Κύπρου", hpti: "Τιμές κατοικιών προς εισόδημα (2015 = 100)", hptiSrc: "Eurostat",
    sales: "Πωλητήρια έγγραφα ακινήτων", salesSrc: "Τμήμα Κτηματολογίου και Χωρομετρίας", more: "Δείτε τα στοιχεία ακινήτων",
    bh: "Βαρόμετρο Κοινής Γνώμης", bs: "Η έρευνα του Business Hub για το τι πιστεύουν οι κάτοικοι της Κύπρου για τις τιμές, την εργασία και την οικονομία. Τα αποτελέσματα εμφανίζονται εδώ μόλις μια έρευνα επαληθευτεί και δημοσιευτεί.",
    bl: "Άνοιγμα Βαρόμετρου",
  },
};

export function CyprusRiskContext({ lang }: { lang: Lang }) {
  const t = T[lang];
  const nf = (v: number, d = 0) => v.toLocaleString(lang === "el" ? "el-GR" : "en-GB", { maximumFractionDigits: d, minimumFractionDigits: d });
  const { data } = useQuery({
    queryKey: ["cy-risk-context"], staleTime: 3600_000,
    queryFn: async () => {
      const ds = { id: "8657d201-bb6b-47d8-be4d-627e64fdaca7" }; // house_price_to_income (stat_datasets is not publicly readable)
      const hpti = ds ? (await supabase.from("stat_observations").select("period, value").eq("dataset_id", ds.id).eq("geo", "CY")
        .not("value", "is", null).order("period", { ascending: false }).limit(1)).data?.[0] ?? null : null;
      const last = (await supabase.from("re_sale_contracts").select("period_date").eq("status", "published").order("period_date", { ascending: false }).limit(1)).data?.[0]?.period_date ?? null;
      let sales: number | null = null;
      if (last) sales = ((await supabase.from("re_sale_contracts").select("contract_count").eq("status", "published").eq("period_date", last)).data ?? [])
        .reduce((s, r) => s + (r.contract_count ?? 0), 0);
      const baro = ((await supabase.rpc("get_barometer_public")).data ?? []) as { headline_el?: string; headline_en?: string }[];
      return { hpti, last, sales, baro: baro[0] ?? null };
    },
  });
  const month = data?.last ? new Date(data.last).toLocaleDateString(lang === "el" ? "el-GR" : "en-GB", { month: "long", year: "numeric" }) : "";
  return (
    <div className="space-y-8 mt-8">
      <CyprusInNumbers lang={lang} />
      <ConsumerSentiment lang={lang} />
      {(data?.hpti || data?.sales != null) && (
        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold">{t.h}</h2>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
            {data?.hpti && (
              <div className="border rounded-md p-4 bg-card">
                <div className="text-xs text-muted-foreground">{t.hpti}</div>
                <div className="text-2xl font-bold mt-1">{nf(Number(data.hpti.value), 1)}</div>
                <div className="text-xs text-muted-foreground mt-1">{data.hpti.period} · {t.hptiSrc}</div>
              </div>
            )}
            {data?.sales != null && (
              <div className="border rounded-md p-4 bg-card">
                <div className="text-xs text-muted-foreground">{t.sales}</div>
                <div className="text-2xl font-bold mt-1">{nf(data.sales)}</div>
                <div className="text-xs text-muted-foreground mt-1">{month} · {t.salesSrc}</div>
              </div>
            )}
          </div>
          <Link to="/real-estate" className="text-primary underline text-sm font-semibold">{t.more} →</Link>
        </section>
      )}
      <section className="border rounded-md p-4 bg-card space-y-2">
        <h2 className="font-serif text-2xl font-semibold">{t.bh}</h2>
        {data?.baro ? <p className="font-semibold">{lang === "el" ? data.baro.headline_el : data.baro.headline_en ?? data.baro.headline_el}</p> : <p className="text-sm text-muted-foreground">{t.bs}</p>}
        <Link to={`/public-opinion-barometer${lang === "el" ? "?lang=el" : ""}`} className="text-primary underline text-sm font-semibold">{t.bl} →</Link>
      </section>
    </div>
  );
}
