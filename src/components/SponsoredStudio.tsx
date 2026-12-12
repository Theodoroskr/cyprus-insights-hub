import { useActiveBanner } from "@/hooks/useActiveBanner";
import { BannerPlaceholder } from "@/components/banners/AdSlot";
import { trackBanner, useBannerImpression } from "@/lib/bannerTracking";

export function SponsoredStudio() {
  const banner = useActiveBanner("custom-studio");
  const ref = useBannerImpression<HTMLAnchorElement>(banner?.image_url ? banner.id : null, "custom-studio");

  return (
    <section aria-label="Custom Studio" className="py-4 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="gazette-head">
          <span>Custom Studio</span>
          <span className="ml-auto font-normal text-muted-foreground">Sponsored</span>
        </div>
        {banner?.image_url ? (
        <a ref={ref} href={banner.click_url} onClick={() => trackBanner(banner.id, "click")} target="_blank" rel="noopener noreferrer sponsored"
          className="block mx-auto w-full max-w-[970px] aspect-[970/250] overflow-hidden rounded-lg bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <img src={banner.image_url} alt={banner.name} loading="lazy" className="w-full h-full object-contain" />
        </a>
        ) : (
          <BannerPlaceholder size="billboard" label="Custom Studio — Advertise here" />
        )}
      </div>
    </section>
  );
}
