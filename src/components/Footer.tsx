import { useUiText } from "@/lib/siteLang";
import { WHOISWHO_PUBLIC } from "@/lib/featureFlags";
import { useWhoIsWhoVisible } from "@/hooks/useIsAdmin";
import { Link } from "react-router-dom";
import { RssFeedLinks } from "@/components/RssFeedLinks";
import { SOCIAL_LINKS } from "@/config/social";
import { XIcon } from "@/components/icons/XIcon";
import { NetworkHomeLink } from "@/components/brand/NetworkHomeLink";
import { useNetworkEdition } from "@/lib/networkEditions";
import { Linkedin, Facebook } from "lucide-react";

export function Footer() {
  const t = useUiText();
  const { visible: showPeople } = useWhoIsWhoVisible();
  const edition = useNetworkEdition();
  const col = (title: string, links: [string, string][]) => (
    <div>
      <h4 className="mb-3">{t(title)}</h4>
      <ul className="space-y-1.5 text-sm text-primary-foreground/75">
        {links.map(([to, label]) => <li key={to + label}><Link to={to} className="hover:underline underline-offset-2">{t(label)}</Link></li>)}
      </ul>
    </div>
  );
  return (
    <footer className="print-footer text-primary-foreground pt-6 pb-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-primary-foreground/25">
          <Link to="/" aria-label="BHub Network home" className="font-serif text-2xl sm:text-3xl font-black tracking-tight leading-none hover:underline underline-offset-4">
            BHub Network
          </Link>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="font-sans text-xs uppercase tracking-widest hover:underline underline-offset-4">
            {t("Back to top ↑")}
          </button>
        </div>

        <div className="footer-cols grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-8 pt-6">
          {col("News & Analysis", [["/news", "Latest News"], ["/blog", "Cyprus Business Blog"], ["/interviews", "Interviews"], ["/economy", "Economic Indicators"], ["/rankings", "Cyprus Rankings"], ["/resources", "Resources"], ...(WHOISWHO_PUBLIC ? [["/whoiswho", "Who's Who"] as [string, string]] : [])])}
          {col("Markets & Data", [["/directory", "Business Directory"], ["/trade", "Trade Intelligence"], ["/real-estate", "Real Estate"], ["/tourism", "Tourism Intelligence"], ["/intelligence/mastercard", "Consumer Spending"], ["/open-data", "Official Data Sources"]])}
          {col("Regulation & Hubs", [["/compliance", "ComplianceHub.cy"], ["/fintech", "FinTechHub.cy"], ["/sme", "SMEHub.cy"], ["/regtech", "RegTechHub.cy"], ["/energy", "EnergyHub.cy"], ["/explore", "TourismHub.cy"], ["/funding", "EU Funding"]])}
          {col("Editions & Learning", [["/executive", "Executive Desk"], ["/", "Cyprus Edition"], ["/greece", "Greece Edition"], ["/intl", "International Edition"], ["/financial-literacy/academy", "Academy"], ["/financial-literacy", "Financial Literacy"]])}
          <div className="col-span-2 md:col-span-1">
            <h4 className="mb-3">Advertise & Contact</h4>
            <ul className="space-y-1.5 text-sm text-primary-foreground/75">
              <li><a href="/marketplace" className="hover:underline underline-offset-2">{t("Advertise & sponsored articles")}</a></li>
              <li><a href="mailto:info@businesshub.cy?subject=Media%20kit" className="hover:underline underline-offset-2">{t("Media kit")}</a></li>
              <li><a href="mailto:info@businesshub.cy?subject=Press%20release" className="hover:underline underline-offset-2">{t("Submit a press release")}</a></li>
              <li><a href="mailto:info@businesshub.cy" className="hover:underline underline-offset-2">info@businesshub.cy</a></li>
              <li>BusinessHub Ltd · {t("Nicosia, Cyprus")}</li>
            </ul>
            <div className="flex gap-2 mt-4">
              <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="BusinessHub.cy on LinkedIn" className="w-8 h-8 border border-primary-foreground/40 hover:bg-primary-foreground/10 flex items-center justify-center"><Linkedin className="h-4 w-4" /></a>
              <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" aria-label="BusinessHub.cy on Facebook" className="w-8 h-8 border border-primary-foreground/40 hover:bg-primary-foreground/10 flex items-center justify-center"><Facebook className="h-4 w-4" /></a>
              <a href={SOCIAL_LINKS.x} target="_blank" rel="noopener noreferrer" aria-label="BusinessHub.cy on X" className="w-8 h-8 border border-primary-foreground/40 hover:bg-primary-foreground/10 flex items-center justify-center"><XIcon className="h-3.5 w-3.5" /></a>
            </div>
          </div>
        </div>

        <div className="mt-8 py-3 border-y border-primary-foreground/25 font-sans text-[11px] uppercase tracking-[0.2em] text-center text-primary-foreground/70">
          BHub Network: BusinessHub.cy · FinTechHub.cy · ComplianceHub.cy · SMEHub.cy · RegTechHub.cy · TourismHub.cy · EnergyHub.cy
        </div>

        <RssFeedLinks />

        <div className="mt-6 text-center text-xs text-primary-foreground/55 space-y-2 font-serif">
          <p>{t("Official figures from CYSTAT, Eurostat, the Cyprus Stock Exchange, the European Central Bank and Transparency International, each credited at source.")}</p>
          <p>© {new Date().getFullYear()} BusinessHub.cy Group. {t("All rights reserved.")} · <Link to="/privacy" className="hover:underline">{t("Privacy Policy")}</Link> · <Link to="/terms" className="hover:underline">{t("Terms of Service")}</Link> · <Link to="/cookies" className="hover:underline">{t("Cookie Policy")}</Link> · <button type="button" onClick={() => window.dispatchEvent(new Event("bh:open-cookie-settings"))} className="hover:underline">{t("Cookie settings")}</button></p>
          <p>{t("Part of")} <NetworkHomeLink className="font-brand font-bold hover:underline" /> · {t("Made with")} <span aria-label="love">♥</span> {t("by")} <a href="https://blenddigital.com" target="_blank" rel="noopener noreferrer" className="hover:underline">Blend Digital</a></p>
        </div>
      </div>
    </footer>
  );
}
