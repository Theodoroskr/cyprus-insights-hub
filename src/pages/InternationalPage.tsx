import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { AdSlot } from "@/components/banners/AdSlot";
import { Button } from "@/components/ui/button";
import { BroadsheetEdition, type BroadsheetSection } from "@/pages/BroadsheetPage";
import { buildIntlHome } from "@/lib/internationalHome";
import { intlSectionPath } from "@/lib/internationalSections";
import { DataBlock, FundingBlock, Heading, MarketEditions, StoryList, storyHref, useNetworkStories, type Row } from "@/components/intl/IntlBlocks";

export default function InternationalPage() {
  const { data: rows = [], isLoading } = useNetworkStories();
  const home = useMemo(() => buildIntlHome(rows), [rows]);
  const { hash } = useLocation();
  // Menu links such as "Fintech" jump to their block once the stories are on the page.
  useEffect(() => {
    if (!hash || isLoading) return;
    const t = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    return () => window.clearTimeout(t);
  }, [hash, isLoading]);

  const top = [home.lead, ...home.latest, ...home.more].filter((s): s is Row => !!s);
  const blocks = [
    { id: "brief", title: "Greece–Cyprus business brief", rows: home.brief, more: intlSectionPath("markets") },
    { id: "companies", title: "Companies & investment", rows: home.companies, more: intlSectionPath("companies") },
    { id: "fintech", title: "Fintech & payments", rows: home.fintech, more: intlSectionPath("fintech") },
    { id: "compliance", title: "Compliance & risk", rows: home.compliance, more: intlSectionPath("compliance") },
  ].filter((b) => b.rows.length);
  // Newspaper front page: top stories first, then each block's stories, each story once.
  const paper = [...new Map([...top, ...home.brief, ...home.companies, ...home.fintech, ...home.compliance].map((r) => [r.id, r])).values()];
  const ids = (rows: Row[]) => new Set(rows.map((r) => r.id));
  const markets = ids(home.brief), companies = ids(home.companies), fin = ids([...home.fintech, ...home.compliance]);
  const sections: BroadsheetSection[] = [
    { key: "a", label: "Front Page", match: () => true },
    { key: "b", label: "Greece–Cyprus Brief", match: (a) => markets.has(a.id) },
    { key: "c", label: "Companies & Investment", match: (a) => companies.has(a.id) },
    { key: "d", label: "Fintech & Compliance", match: (a) => fin.has(a.id) },
  ];
  const briefTarget = home.brief.length ? "#brief" : "#top";

  return <div className="min-h-screen bg-background">
    <SEOHead title="Business intelligence across markets | BHub Network"
      description="Company developments, investment, regulation, funding and official economic data across Cyprus, Greece and the EU, from the BHub Network editions."
      path="/intl" />
    <TopNavigation onSearch={() => {}} />
    <div className="container mx-auto px-4 pt-5"><AdSlot size="wide-banner" slotId="intl-top" /></div>
    <main className="container mx-auto px-4 py-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">BHub Network · International edition</p>
      <h1 className="font-serif text-3xl md:text-4xl font-bold mt-1">Business intelligence across markets</h1>
      <p className="text-muted-foreground mt-2 max-w-3xl">Follow company developments, investment, regulation, funding and economic data across Cyprus, Greece and the EU.</p>
      <div className="flex flex-wrap gap-3 mt-4">
        <Button asChild><a href="#markets">Explore markets</a></Button>
        <Button asChild variant="outline"><a href={briefTarget}>Read the latest brief</a></Button>
      </div>

      <section aria-labelledby="top" className="mt-8">
        <h2 id="top" className="sr-only scroll-mt-24">Top stories</h2>
        <BroadsheetEdition compact edition="intl" stories={paper} loading={isLoading} sections={sections} href={storyHref} />
      </section>

      <div className="mt-10"><AdSlot size="leaderboard" slotId="intl-mid" /></div>

      <MarketEditions more={{ to: intlSectionPath("markets"), label: "All markets" }} />

      {blocks.length > 0 && <div className="grid md:grid-cols-2 gap-x-8 gap-y-10 mt-12">
        {blocks.map((b, i) => <section key={b.id} aria-labelledby={b.id} className={`min-w-0 ${i === blocks.length - 1 && blocks.length % 2 ? "md:col-span-2" : ""}`}>
          <Heading id={b.id} more={{ to: b.more, label: "More" }}>{b.title}</Heading>
          <StoryList rows={b.rows} />
        </section>)}
      </div>}

      <FundingBlock more={{ to: intlSectionPath("funding"), label: "All funding" }} />

      <div className="mt-12"><AdSlot size="leaderboard" slotId="intl-footer" /></div>

      <DataBlock more={{ to: intlSectionPath("data"), label: "All data" }} />
    </main>
    <Footer />
  </div>;
}
