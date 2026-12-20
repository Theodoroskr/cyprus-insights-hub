import { uiText, useSiteLang } from "@/lib/siteLang";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

type Quote = { symbol: string; name: string; updated_at: string; category: string; value: number; change_pct: number; currency: string };

const fmt = (q: Quote) => {
  const c = q.currency === "USD" ? "$" : q.currency === "EUR" ? "€" : "";
  if (q.category === "fx") return q.value.toFixed(4);
  if (q.category === "commodity") return `${c}${q.value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  return `${c}${q.value.toFixed(3)}`;
};

/** Market prices from market_quotes, set like a newspaper's markets line. */
export function BroadsheetTicker() {
  const lang = useSiteLang();
  const { data = [] } = useQuery({
    queryKey: ["market-quotes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("market_quotes")
        .select("symbol,name,category,value,change_pct,currency,display_order,updated_at")
        .eq("active", true).order("display_order", { ascending: true });
      if (error) throw error;
      return (data || []) as Quote[];
    },
    refetchInterval: 5 * 60 * 1000,
    staleTime: 60 * 1000,
  });
  const items = data.filter((q) => q.value > 0);
  if (!items.length) return null;
  const latest = items.reduce((m, q) => (q.updated_at > m ? q.updated_at : m), items[0].updated_at);
  const asOf = new Date(latest).toLocaleString(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Nicosia" });
  return (
    <div data-testid="broadsheet-ticker" className="flex items-center border-b border-[hsl(var(--ink))] font-sans text-[11px] uppercase tracking-wider">
      <span className="relative z-10 shrink-0 bg-[hsl(var(--ink))] text-[hsl(var(--newsprint))] px-2 py-1.5 font-bold" title={lang === "el" ? `Τιμές κλεισίματος ΧΑΚ και συναλλαγματικές ισοτιμίες, ${asOf} ώρα Κύπρου` : `Cyprus Stock Exchange closing prices and exchange rates, as of ${asOf} Cyprus time`}>{lang === "el" ? "ΧΑΚ & Ισοτιμίες" : "CSE & FX"} · {asOf}</span>
      <div className="ticker-container py-1.5 flex-1 min-w-0 overflow-hidden">
        <div className="ticker-content">
          {[...items, ...items].map((q, i) => (
            <span key={`${q.symbol}-${i}`} className="inline-flex gap-1.5 px-4 border-r border-[hsl(var(--ink)/0.3)]">
              <b>{uiText(q.name, lang)}</b><span className="font-source-serif normal-case">{fmt(q)}</span>
              {q.change_pct !== 0 && <span>{q.change_pct > 0 ? "▲" : "▼"} {Math.abs(q.change_pct).toFixed(2)}%</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
