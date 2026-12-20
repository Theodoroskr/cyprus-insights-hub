import { useUiText } from "@/lib/siteLang";
import { Link } from "react-router-dom";
import { SectionHeadlines } from "@/components/home/SectionHeadlines";
import { useSectionStories } from "@/hooks/useSectionStories";
import type { SectionStory } from "@/lib/sectionStories";
import { Shield, Landmark, AlertTriangle, Cpu, ArrowRight } from "lucide-react";

interface SectionBannerItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  ctaText: string;
  stories?: SectionStory[];
}

function SectionBannerItem({ icon, title, description, href, ctaText, stories }: SectionBannerItemProps) {
  return (
    <div className="py-5 flex flex-col h-full">
      <Link to={href} className="group flex flex-col">
        <div className="flex items-start gap-3 mb-3">
          <div className="shrink-0 pt-1">
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-serif font-bold text-foreground text-lg mb-1 group-hover:underline">{title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed article-body">{description}</p>
          </div>
        </div>
        <div className="mt-auto pt-3">
          <span className="text-[11px] text-foreground font-bold flex items-center gap-1 group-hover:gap-2 transition-all uppercase tracking-widest font-sans">
            {ctaText}
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </Link>
      <SectionHeadlines stories={stories} />
    </div>
  );
}

export const SECTION_KEYS = [{ id: "compliance", vertical: "compliance" }, { id: "fintech", vertical: "fintech" }, { id: "regtech", vertical: "regtech" }, { id: "risk", vertical: "compliance" }];

export function SectionBanners({ exclude = [] }: { exclude?: string[] }) {
  const t = useUiText();
  const { data } = useSectionStories(SECTION_KEYS, 2, exclude);
  return (
    <section className="section-rule">
      <div className="container mx-auto px-4">
        <p className="gazette-head">{t("Sections")}</p>
        <div className="grid md:grid-cols-4 gap-0 divide-y md:divide-y-0 md:divide-x divide-border">
          <div className="md:pr-6">
            <SectionBannerItem
              icon={<Shield className="h-4 w-4 text-compliance" />}
              title={t("Compliance Intelligence")}
              description={t("AML, KYC, and EU regulatory frameworks for Cyprus-based firms. Stay informed on obligations.")}
              href="/compliance"
              stories={data?.compliance}
              ctaText={t("Compliance")}
            />
          </div>
          <div className="md:px-6">
            <SectionBannerItem
              icon={<Landmark className="h-4 w-4 text-fintech" />}
              title={t("FinTech & Licensing")}
              description={t("EU licensing, MiCA, and DORA requirements for fintech firms operating from Cyprus.")}
              href="/fintech"
              stories={data?.fintech}
              ctaText="FinTech"
            />
          </div>
          <div className="md:px-6">
            <SectionBannerItem
              icon={<Cpu className="h-4 w-4 text-primary" />}
              title={t("RegTech & ICT Risk")}
              description={t("DORA readiness, NIS2 compliance, and cyber risk frameworks for regulated entities.")}
              href="/regtech"
              stories={data?.regtech}
              ctaText="RegTech"
            />
          </div>
          <div className="md:pl-6">
            <SectionBannerItem
              icon={<AlertTriangle className="h-4 w-4 text-warning" />}
              title={t("Risk & Due Diligence")}
              description={t("Country risk scores, FATF evaluations, and cross-border due diligence requirements.")}
              href="/compliance#alerts"
              stories={data?.risk}
              ctaText={t("Risk")}
            />
          </div>
        </div>
      </div>
    </section>
  );
}