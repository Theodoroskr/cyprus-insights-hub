import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Heading } from "@/components/intl/IntlBlocks";
import { grEnHref } from "@/lib/edition";
import { statusLine } from "@/lib/opportunities";

/** International front page: EU calls (members) and Greek public tenders (public KIMDIS data), closing soonest first. */
export function CrossBorderBlock() {
  const { user } = useAuth();
  const today = new Date().toISOString().slice(0, 10);
  const tenders = useQuery({ queryKey: ["intl-gr-tenders"], staleTime: 600_000, queryFn: async () =>
    (await supabase.from("gr_procurement_notices").select("reference_number,title,title_en,authority_name_en,authority_name,deadline_at,official_url")
      .eq("kind", "tender").eq("cancelled", false).is("superseded_by", null).gt("deadline_at", new Date().toISOString())
      .order("deadline_at").limit(5)).data ?? [] });
  const calls = useQuery({ queryKey: ["intl-eu-calls", user?.id], enabled: !!user, staleTime: 600_000, queryFn: async () =>
    (await supabase.from("funding_calls").select("slug,title_en,issuer,deadline_date,opening_date").eq("status", "verified").eq("geography", "eu")
      .gte("deadline_date", today).order("deadline_date").limit(5)).data ?? [] });
  const date = (d: string | null) => (d ? format(new Date(d), "d MMM yyyy") : "Not stated");
  return <section aria-labelledby="cross-border" className="mt-12" data-testid="cross-border">
    <Heading id="cross-border" more={{ to: grEnHref("/greece/funding"), label: "All opportunities" }}>Cross-Border Opportunities</Heading>
    <div className="grid md:grid-cols-2 gap-8 mt-4">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">EU funding calls open to Cyprus & Greece</h3>
        {!user ? <p className="text-sm text-muted-foreground">Over 500 verified EU calls, closing soonest first. <Link to="/funding" className="underline">Register free to see them</Link>.</p>
          : <ul className="divide-y divide-border">{(calls.data ?? []).map((c) => <li key={c.slug} className="py-2">
            <Link to={`/funding/${c.slug}`} className="font-serif font-semibold hover:underline line-clamp-2">{c.title_en}</Link>
            <p className="text-xs text-muted-foreground">{c.issuer} · {date(c.deadline_date)} · {statusLine(c, today, "en")}</p>
          </li>)}</ul>}
      </div>
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Greek public tenders closing soonest</h3>
        <ul className="divide-y divide-border">{(tenders.data ?? []).map((t) => <li key={t.reference_number} className="py-2">
          <a href={t.official_url} target="_blank" rel="noopener noreferrer" className="font-serif font-semibold hover:underline line-clamp-2" lang={t.title_en ? "en" : "el"}>{t.title_en ?? t.title}</a>
          <p className="text-xs text-muted-foreground">{t.authority_name_en ?? t.authority_name} · deadline {date(t.deadline_at)} <ExternalLink className="inline h-3 w-3" /></p>
        </li>)}</ul>
        <p className="text-xs text-muted-foreground mt-2">Source: KIMDIS, the official Greek procurement register. <Link to={grEnHref("/greece/opportunities")} className="underline">All Greek tenders</Link></p>
      </div>
    </div>
  </section>;
}
