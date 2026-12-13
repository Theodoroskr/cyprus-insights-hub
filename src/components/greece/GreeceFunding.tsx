import { type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { FundingCard, type CallCardData } from "@/components/funding/FundingCard";
import { FundingGate } from "@/components/funding/FundingGate";
import { APPLICANTS, SECTORS } from "@/lib/funding";
import { CLOSING_SOON_DAYS, STATUS_LABEL, deadlineStatus, grFundingTab, type GrFundingTab, type Lang } from "@/lib/opportunities";
import { grLangHref } from "@/lib/edition";
import { OfficialNotices } from "@/components/greece/OfficialNotices";

const COLS = "slug,title_en,title_el,issuer,programme,eligibility_summary,instrument_type,sectors,deadline_date,deadline_time,opening_date,application_url,official_url,total_budget_eur,call_reference";
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Greece «Χρηματοδοτήσεις & Διαγωνισμοί»: open calls, closing soon, news — tab and filters live in the address. */
export function GreeceFunding({ lang, news }: { lang: Lang; news: ReactNode }) {
  const el = lang === "el";
  const [params, setParams] = useSearchParams();
  const tab = grFundingTab(params);
  const sector = params.get("sector") ?? "", applicant = params.get("applicant") ?? "";
  const { user, loading } = useAuth();
  const set = (k: string, v: string) => setParams((prev) => { const n = new URLSearchParams(prev); if (v) n.set(k, v); else n.delete(k); return n; });
  const today = iso(new Date());
  const soon = iso(new Date(Date.now() + CLOSING_SOON_DAYS * 86_400_000));

  const calls = useQuery({
    queryKey: ["gr-funding-calls", tab, sector, applicant, user?.id],
    enabled: !!user && tab !== "news",
    queryFn: async () => {
      let q = supabase.from("funding_calls").select(COLS).eq("status", "verified").in("geography", ["eu"]);
      q = tab === "closing" ? q.gte("deadline_date", today).lte("deadline_date", soon) : q.in("call_state", ["open", "ongoing"]);
      if (sector) q = q.contains("sectors", [sector]);
      if (applicant) q = q.contains("applicant_types", [applicant]);
      const { data, error } = await q.order("deadline_date", { ascending: true, nullsFirst: false }).limit(60);
      if (error) throw error;
      return (data ?? []) as (CallCardData & { opening_date: string | null })[];
    },
  });
  const preview = useQuery({ queryKey: ["funding-preview"], enabled: !loading && !user && tab !== "news",
    queryFn: async () => ((await supabase.rpc("get_funding_preview")).data ?? []) as CallCardData[] });

  const filter = (label: string, value: string, key: string, map: Record<string, Record<Lang, string>>) =>
    <Select value={value || "all"} onValueChange={(v) => set(key, v === "all" ? "" : v)}>
      <SelectTrigger aria-label={label} className="w-56"><SelectValue /></SelectTrigger>
      <SelectContent><SelectItem value="all">{label}: {el ? "όλα" : "all"}</SelectItem>
        {Object.entries(map).map(([k, v]) => <SelectItem key={k} value={k}>{v[lang]}</SelectItem>)}</SelectContent>
    </Select>;

  return <div data-testid="greece-funding">
    <div className="bg-card border border-border rounded-xl p-6 md:p-8 mb-8">
      <h1 className="text-3xl font-serif font-bold">{el ? "Χρηματοδοτήσεις & Διαγωνισμοί" : "Funding & Tenders"}</h1>
      <p className="text-muted-foreground mt-2 max-w-3xl">{el
        ? "Επιβεβαιωμένες ευρωπαϊκές προσκλήσεις ανοιχτές σε επιχειρήσεις στην Ελλάδα, όσες λήγουν σύντομα, και ειδήσεις χρηματοδότησης. Για δημόσιους διαγωνισμούς από το ΚΗΜΔΗΣ δείτε τις "
        : "Verified EU funding calls open to applicants in Greece, those closing soon, and funding news. For Greek public tenders from KIMDIS, see "}
        <Link to={grLangHref("/greece/opportunities", lang)} className="underline">{el ? "Ευκαιρίες" : "Opportunities"}</Link>.</p>
      <Tabs value={tab} onValueChange={(v) => set("tab", v === "open" ? "" : v)} className="mt-5">
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="open">{el ? "Ανοιχτές προσκλήσεις" : "Open calls"}</TabsTrigger>
          <TabsTrigger value="closing">{el ? "Λήγουν σύντομα" : "Closing soon"}</TabsTrigger>
          <TabsTrigger value="news">{el ? "Ειδήσεις" : "News"}</TabsTrigger>
        </TabsList>
      </Tabs>
      {tab !== "news" && user && <div className="flex flex-wrap gap-2 mt-4">
        {filter(el ? "Τομέας" : "Sector", sector, "sector", SECTORS)}
        {filter(el ? "Αιτητές" : "Applicants", applicant, "applicant", APPLICANTS)}
      </div>}
    </div>
    {tab === "news" ? news : !user ? <div className="space-y-6">
      {!!preview.data?.length && <div className="grid md:grid-cols-3 gap-5">{preview.data.map((c) => <FundingCard key={c.slug} c={c} lang={lang} preview />)}</div>}
      <FundingGate lang={lang} />
    </div> : calls.isLoading ? <div className="h-48 rounded-lg bg-muted animate-pulse" />
      : calls.isError ? <p className="text-sm text-muted-foreground">{el ? "Οι προσκλήσεις δεν φορτώθηκαν." : "Could not load calls."}</p>
      : !calls.data?.length ? <p className="border border-dashed border-border p-6 text-sm text-muted-foreground">{el ? "Καμία πρόσκληση με αυτά τα φίλτρα." : "No calls match these filters."}</p>
      : <>
        <p className="text-xs text-muted-foreground mb-3">{calls.data.length}{calls.data.length === 60 ? "+" : ""} {el ? "προσκλήσεις" : "calls"}</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{calls.data.map((c) => { const s = deadlineStatus(c, today); return <div key={c.slug} className="flex flex-col gap-1">
          <Badge variant={s === "closing_soon" ? "destructive" : "outline"} className="w-fit text-[10px]">{STATUS_LABEL[s][lang]}</Badge>
          <FundingCard c={c} lang={lang} />
        </div>; })}</div>
      </>}
    {tab !== "news" && <OfficialNotices lang={lang} closingOnly={tab === "closing"} />}
  </div>;
}
