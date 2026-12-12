import { AdSlot } from "@/components/banners/AdSlot";

export function SponsoredStudio() {
  return (
    <section aria-label="Custom Studio" className="py-4 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="gazette-head">
          <span>Custom Studio</span>
          <span className="ml-auto font-normal text-muted-foreground">Sponsored</span>
        </div>
        <AdSlot size="billboard" slotId="custom-studio" label="Custom Studio — Advertise here" />
      </div>
    </section>
  );
}
