import { useUiText } from "@/lib/siteLang";
import { AdSlot } from "@/components/banners/AdSlot";

export function SponsoredStudio() {
  const t = useUiText();
  return (
    <section aria-label={t("Custom Studio")} className="py-4 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="gazette-head">
          <span>{t("Custom Studio")}</span>
          <span className="ml-auto font-normal text-muted-foreground">{t("Sponsored")}</span>
        </div>
        <AdSlot size="billboard" slotId="custom-studio" label={t("Custom Studio — Advertise here")} />
      </div>
    </section>
  );
}
