import { useUiText } from "@/lib/siteLang";
import { useNavigate } from "react-router-dom";
import { useActiveBanner } from "@/hooks/useActiveBanner";
import { isModifiedClick, trackBanner, useBannerImpression } from "@/lib/bannerTracking";

type AdSize = "leaderboard" | "banner" | "mrec" | "skyscraper" | "billboard" | "wide-banner";

interface AdSlotProps {
  size?: AdSize;
  label?: string;
  /** banner_placements.slot_id; defaults to the size key */
  slotId?: string;
}

const AD_SIZES: Record<AdSize, string> = {
  leaderboard: "max-w-[728px] aspect-[728/90]",
  banner: "max-w-[468px] aspect-[468/60]",
  mrec: "max-w-[300px] aspect-[300/250]",
  skyscraper: "max-w-[160px] aspect-[160/600]",
  billboard: "max-w-[970px] aspect-[970/250]",
  "wide-banner": "max-w-[970px] aspect-[970/125]",
};

// Live artwork keeps its own proportions inside the booked slot's limits. This avoids
// empty bands when, for example, a 970×125 creative is booked into a 970×250 place.
const AD_MAX_WIDTH: Record<AdSize, string> = {
  leaderboard: "max-w-[728px]",
  banner: "max-w-[468px]",
  mrec: "max-w-[300px]",
  skyscraper: "max-w-[160px]",
  billboard: "max-w-[970px]",
  "wide-banner": "max-w-[970px]",
};

const AD_MAX_HEIGHT: Record<AdSize, string> = {
  leaderboard: "max-h-[90px]",
  banner: "max-h-[60px]",
  mrec: "max-h-[250px]",
  skyscraper: "max-h-[600px]",
  billboard: "max-h-[250px]",
  "wide-banner": "max-h-[125px]",
};

export const AD_DIMENSIONS: Record<AdSize, string> = {
  leaderboard: "728×90", banner: "468×60", mrec: "300×250", skyscraper: "160×600", billboard: "970×250", "wide-banner": "970×125",
};

/** Homepage slots show a labelled placeholder while unsold. */
export const PLACEHOLDER_SLOTS = new Set(["custom-studio", "homepage-stories", "homepage-footer", "homepage-top", "homepage-feed-top", "homepage-mid", "fintech-top", "compliance-top", "regtech-top", "tourism-top", "homepage-lead", "fintech-mid", "compliance-mid", "regtech-mid", "tourism-mid", "energy-top", "energy-mid", "greece-top", "greece-mid", "greece-footer", "intl-top", "intl-mid", "intl-footer", "greece-stories", "greece-lead", "intl-stories", "intl-lead", "fintech-feed-top", "compliance-feed-top", "regtech-feed-top", "tourism-feed-top", "energy-feed-top", "fintech-footer", "compliance-footer", "regtech-footer", "tourism-footer", "energy-footer"]);

export function BannerPlaceholder({ size, label }: { size: AdSize; label?: string }) {
  const t = useUiText();
  const compact = size === "leaderboard" || size === "banner" || size === "wide-banner";
  return (
    <div className="flex justify-center">
      <a
        href="/marketplace?tab=banners"
        className={`w-full ${AD_SIZES[size]} border border-dashed border-[hsl(var(--ink)/0.4)] bg-transparent flex ${compact ? "flex-row gap-3" : "flex-col gap-1"} items-center justify-center text-center text-muted-foreground hover:border-primary hover:text-foreground transition-colors`}
      >
        <span className="text-[10px] uppercase tracking-widest">{t(label ?? "Advertise here")}</span>
        <span className="text-xs">{AD_DIMENSIONS[size]}</span>
        <span className="text-xs font-semibold text-primary">{t("Partner with us →")}</span>
      </a>
    </div>
  );
}

/** Renders a live banner; homepage slots show a placeholder, others render nothing. */
export function AdSlot({ size = "leaderboard", slotId, label }: AdSlotProps) {
  const t = useUiText();
  const banner = useActiveBanner(slotId ?? size);
  const bannerId = banner?.image_url ? banner.id : null;
  const ref = useBannerImpression<HTMLDivElement>(bannerId, slotId ?? size);
  const navigate = useNavigate();
  if (!banner?.image_url) {
    return slotId && PLACEHOLDER_SLOTS.has(slotId) ? <BannerPlaceholder size={size} label={label} /> : null;
  }
  // House banners link to our own pages ("/economy") and open in the same tab.
  const internal = banner.click_url.startsWith("/");

  return (
    <div ref={ref} className="flex justify-center" data-banner-slot={slotId ?? size}>
      <a
        href={banner.click_url}
        onAuxClick={(e) => { if (e.button === 1) trackBanner(banner.id, "click"); }}
        onClick={(e) => {
          trackBanner(banner.id, "click");
          // Own pages open inside the site, so the count is never cut off by a reload.
          if (internal && !isModifiedClick(e)) { e.preventDefault(); navigate(banner.click_url); }
        }}
        {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer sponsored" })}
        className={`relative block max-w-full overflow-hidden border border-[hsl(var(--ink)/0.3)] ${AD_MAX_WIDTH[size]}`}
      >
        <img src={banner.image_url} alt={banner.name} className={`block w-auto h-auto max-w-full ${AD_MAX_HEIGHT[size]}`} loading="lazy" />
        <span className="absolute top-1 right-1 text-[8px] uppercase tracking-widest bg-[hsl(var(--newsprint)/0.9)] text-[hsl(var(--ink)/0.7)] px-1.5">
          {t("Advertisement")}
        </span>
      </a>
    </div>
  );
}

/** Inline ad between content sections — collapses fully when unsold */
export function InlineAdSlot({ size = "leaderboard", slotId }: AdSlotProps) {
  const banner = useActiveBanner(slotId ?? size);
  if (!banner) return null;
  return (
    <div className="py-4">
      <div className="container mx-auto px-4">
        <AdSlot size={size} slotId={slotId} />
      </div>
    </div>
  );
}

/** Sidebar ads — 300×250 MREC, only when sold */
export function SidebarAdSlot() {
  return (
    <div className="space-y-4">
      <AdSlot size="mrec" slotId="mrec" />
      
    </div>
  );
}
