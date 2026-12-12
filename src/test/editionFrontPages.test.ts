import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const src = (f: string) => readFileSync(f, "utf8");

/** The three edition front pages carry the brand once, in the newspaper nameplate, and print their top ad under it. */
describe("edition front pages", () => {
  it("shows no nameplate in the top bar on the three edition front pages", () => {
    const nav = src("src/components/TopNavigation.tsx");
    expect(nav, "the header lockup must be gated behind hideBrand").toMatch(/\{!hideBrand && \([\s\S]*?<BrandLockup/);
    expect(nav, "the strip wordmark must be gated behind hideBrand").toMatch(/\{hideBrand \? <span aria-hidden \/>\s*:\s*<NetworkHomeLink/);
    expect(src("src/pages/Index.tsx")).toContain("<TopNavigation onSearch={handleSearch} hideBrand />");
    expect(src("src/pages/InternationalPage.tsx")).toContain("<TopNavigation onSearch={() => {}} hideBrand />");
    const gr = src("src/pages/greece/GreecePage.tsx");
    expect(gr).toContain("hideBrand={hideBrand}");
    expect(gr, "only the Greece front page hides the nameplate; section pages keep it").toContain("hideBrand={!section && !slug}");
  });

  it("prints the edition's top banner directly under the nameplate", () => {
    const masthead = src("src/components/broadsheet/BroadsheetMasthead.tsx");
    expect(masthead, "the banner must sit between the nameplate and the ticker").toMatch(/<\/header>\s*\{banner\}\s*<BroadsheetTicker/);
    expect(src("src/pages/Index.tsx")).toMatch(/topBanner=\{<AdSlot size="billboard" slotId="homepage-top"/);
    expect(src("src/pages/InternationalPage.tsx")).toMatch(/topBanner=\{<AdSlot size="wide-banner" slotId="intl-top"/);
    expect(src("src/pages/greece/GreecePage.tsx")).toMatch(/topBanner=\{<AdSlot size="wide-banner" slotId="greece-top"/);
  });

  it("never prints the edition's top banner twice", () => {
    const count = (f: string, slot: string) => (src(f).match(new RegExp(`slotId="${slot}"`, "g")) ?? []).length;
    expect(count("src/pages/Index.tsx", "homepage-top")).toBe(1);
    expect(count("src/pages/InternationalPage.tsx", "intl-top")).toBe(1);
    // Greece: once under the nameplate on the front page, once above the nav on its other pages.
    expect(count("src/pages/greece/GreecePage.tsx", "greece-top")).toBe(2);
  });
});
