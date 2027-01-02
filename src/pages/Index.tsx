import { useUiText } from "@/lib/siteLang";
import { useSiteLang } from "@/lib/siteLang";
import { CY_HOME_SEO, mostReadJsonLd } from "@/lib/editionLabels";
import { useState } from "react";
import { SEOHead } from "@/components/SEOHead";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { BriefingPopup } from "@/components/home/BriefingPopup";
import { Link } from "react-router-dom";
import { Landmark, Euro, Shield, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewsTicker } from "@/components/NewsTicker";
import { TopNavigation } from "@/components/TopNavigation";
import { HeroBanner } from "@/components/banners/HeroBanner";
import { SectionBanners, SECTION_KEYS } from "@/components/banners/SectionBanners";
import { BroadsheetEdition, homepageHref } from "@/pages/BroadsheetPage";
import { SponsoredStudio } from "@/components/SponsoredStudio";
import { SearchResults } from "@/components/SearchResults";
import { Footer } from "@/components/Footer";
import { PartnerStrip } from "@/components/banners/PartnerStrip";
import { ArticleCounter } from "@/components/auth/ArticleCounter";
import { LeaderboardAdSlot } from "@/components/banners/LeaderboardAdSlot";
import { DirectoryPreview } from "@/components/DirectoryPreview";
import { DirectoryCtaBanner } from "@/components/DirectoryCtaBanner";
import { AdSlot } from "@/components/banners/AdSlot";
import { SectionHeadlines } from "@/components/home/SectionHeadlines";
import { useSectionStories } from "@/hooks/useSectionStories";
import { useMostRead } from "@/components/broadsheet/BroadsheetExtras";
import { CpiHomeCard } from "@/components/home/CpiHomeCard";
import { BusinessBlogPreview } from "@/components/home/BusinessBlogPreview";
import { LatestJobs } from "@/components/jobs/LatestJobs";
import { EditorsNote } from "@/components/broadsheet/EditorsNote";

const HUB_KEYS = [{ id: "/fintech", vertical: "fintech" }, { id: "/sme", vertical: "sme" }, { id: "/compliance", vertical: "compliance" }];

function HubTripleRow({ exclude }: { exclude: string[] }) {
  const t = useUiText();
  // Same pick as the Sections row, so the Hubs never repeat its headlines.
  const { data } = useSectionStories([...SECTION_KEYS, ...HUB_KEYS], 2, exclude);
  const hubs = [
    {
      icon: <Landmark className="h-6 w-6 text-fintech" />,
      title: "FinTech Hub",
      description: "MiCA, DORA, AML & NIS2 regulatory coverage, licensing news, and fintech intelligence.",
      href: "/fintech",
      cta: "Explore FinTech",
      accentClass: "bg-fintech/10 border-fintech/20",
      iconBg: "bg-fintech/10",
    },
    {
      icon: <Euro className="h-6 w-6 text-secondary" />,
      title: "EU Funding & Grants",
      description: "Check eligibility for Horizon Europe, Digital Europe, and other EU programmes for Cyprus businesses.",
      href: "/sme",
      cta: "Open SME Toolkit",
      accentClass: "bg-secondary/10 border-secondary/20",
      iconBg: "bg-secondary/10",
    },
    {
      icon: <Shield className="h-6 w-6 text-compliance" />,
      title: "Compliance & Risk",
      description: "Regulatory alerts, AML compliance tools, and country risk analysis on the dedicated hub.",
      href: "/compliance",
      cta: "Open Compliance",
      accentClass: "bg-compliance/10 border-compliance/20",
      iconBg: "bg-compliance/10",
    },
  ];

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <p className="gazette-head">{t("The Hubs")}</p>
        <div className="grid md:grid-cols-3 gap-0 divide-y md:divide-y-0 md:divide-x divide-[hsl(var(--ink)/0.3)]">
          {hubs.map((hub) => (
            <div key={hub.href} className="flex flex-col py-5 md:px-6 first:md:pl-0 last:md:pr-0">
            <Link
              to={hub.href}
              className="group flex flex-col"
            >
              <div className="mb-3">
                {hub.icon}
              </div>
              <h3 className="font-serif font-bold text-xl text-foreground mb-2 group-hover:underline">
                {t(hub.title)}
              </h3>
              <p className="font-source-serif text-sm text-muted-foreground leading-relaxed mb-4 flex-1">
                {t(hub.description)}
              </p>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-foreground group-hover:gap-2.5 transition-all">
                {t(hub.cta)}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
            <SectionHeadlines stories={data?.[hub.href]} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}



const Index = () => {
  const t = useUiText();
  const [searchQuery, setSearchQuery] = useState("");
  // Stories the newspaper and Most Read already show; Sections and The Hubs skip them.
  const [paperIds, setPaperIds] = useState<string[]>([]);
  const { data: mostRead = [] } = useMostRead();
  const lang = useSiteLang();
  const home = CY_HOME_SEO[lang];
  const exclude = [...paperIds, ...mostRead.slice(0, 15).map((m: any) => m.article_id)];
  // Same query as The Hubs (cached), so Business Index also skips the Sections and Hubs headlines.
  const { data: lower } = useSectionStories([...SECTION_KEYS, ...HUB_KEYS], 2, exclude);
  const excludeAll = [...exclude, ...Object.values(lower ?? {}).flat().map((s) => s.id)];
  const [showBeta, setShowBeta] = useState(() => typeof window === "undefined" || !localStorage.getItem("bh_beta_dismissed"));

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCloseSearch = () => {
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-background broadsheet-reader">
      <SEOHead title={home.title} description={home.description} path="/" jsonLd={mostReadJsonLd(mostRead, home.mostRead)} />
      {/* Live Business Ticker */}
      <NewsTicker />
      
      {/* Article Limit Counter */}
      <ArticleCounter />

      {/* Top Navigation */}
      <TopNavigation onSearch={handleSearch} hideBrand />

      <h1 className="container mx-auto px-4 py-5 text-center font-serif text-2xl md:text-3xl font-bold leading-tight text-foreground">{home.h1}</h1>

      {/* Free Beta Banner */}
      {showBeta && (
        <div className="bg-secondary/10 border-b border-secondary/20 py-1 text-center text-xs relative">
          <span className="text-foreground">{t("Free during beta — full access, no credit card required.")}{" "}</span>
          <Link to="/dashboard" className="text-secondary font-semibold hover:underline">{t("Create free account →")}</Link>
          <button
            aria-label={t("Dismiss")}
            onClick={() => { localStorage.setItem("bh_beta_dismissed", "1"); setShowBeta(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}


      {/* Main Content — content-first, FC-inspired density */}
      <main>
        {/* Intelligence Hub — 3-column hero layout */}
        <BroadsheetEdition href={homepageHref} compact topics={<HeroBanner />} onShown={setPaperIds}
          topBanner={<AdSlot size="billboard" slotId="homepage-top" />} />

        {/* Main homepage partner placement */}
        <SponsoredStudio />

        {/* Latest Stories Feed — with inline Premium indicators + sidebar ads */}
        <div className="container mx-auto px-4 pt-6"><AdSlot size="billboard" slotId="homepage-feed-top" /></div>

        {/* Verticals strip */}
        <SectionBanners exclude={exclude} />

        {/* Intelligence Directory Preview */}
        <DirectoryPreview exclude={excludeAll} />

        {/* Featured Companies by City */}
        <DirectoryCtaBanner />
        <CpiHomeCard />
        <BusinessBlogPreview />

        <LeaderboardAdSlot slotId="homepage-mid" />

        
        <LatestJobs edition="cy" lang={lang} />

        {/* FinTech · EU Funding · Compliance — 3-column row */}
        <HubTripleRow exclude={exclude} />

        <div className="container mx-auto px-4"><EditorsNote edition="cy" /></div>
      </main>

      {/* Newsletter Signup */}
      <NewsletterSignup />
      <BriefingPopup />

      
      {/* Partner Strip */}
      <PartnerStrip />

      {/* Dedicated footer placement, never repeated above the headlines */}
      <LeaderboardAdSlot slotId="homepage-footer" />
      
      {/* Footer */}
      <Footer />
      
      {/* Search Results Overlay */}
      {searchQuery && (
        <SearchResults query={searchQuery} onClose={handleCloseSearch} />
      )}
    </div>
  );
};

export default Index;
