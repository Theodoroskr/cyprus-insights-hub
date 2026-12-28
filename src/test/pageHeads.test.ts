import { describe, expect, it } from "vitest";
import { buildPageHtml, companyHead, sectionHead, SEARCH_PAGE_HEAD } from "@/lib/pageHeads";
import { DIRECTORY_SECTORS, DIRECTORY_SEO, sectorPath, sectorSeo } from "@/lib/directorySectors";
import { STATIC_ENTRIES } from "@/lib/sitemap";

const TPL = `<html><head><title>BusinessHub.cy — Cyprus Business Intelligence Platform</title><meta data-rh="true" name="description" content="site" /></head><body></body></html>`;

describe("publish-time page heads", () => {
  it("gives every sitemap section page (except the homepage) its own head", () => {
    const missing = STATIC_ENTRIES.filter((e) => e.path !== "/" && !e.path.startsWith("/resources/") && !sectionHead(e.path)).map((e) => e.path);
    expect(missing).toEqual([]);
  });
  it("points each page's canonical at itself, not the homepage", () => {
    const html = buildPageHtml(TPL, sectionHead("/funding")!);
    expect(html).toContain('rel="canonical" href="https://bhubnetwork.com/funding"');
    expect(html).not.toContain("Cyprus Business Intelligence Platform");
    expect(html.match(/name="description"/g)).toHaveLength(1);
  });
  it("uses identical directory search facts in the page and publish-time head", () => {
    expect(sectionHead("/directory")?.title).toBe(DIRECTORY_SEO.title);
    expect(sectionHead("/directory")?.description).toBe(DIRECTORY_SEO.description);
  });
  it("publishes every known sector with its own head, visible introduction and sitemap entry", () => {
    for (const sector of DIRECTORY_SECTORS) {
      const path = sectorPath(sector), head = sectionHead(path)!;
      expect(head.title).toBe(sectorSeo(sector).title);
      expect(STATIC_ENTRIES.some((e) => e.path === path)).toBe(true);
      const html = buildPageHtml('<html><head><title>Site</title></head><body><div id="root"></div></body></html>', head);
      expect(html).toContain(`href="https://bhubnetwork.com${path}"`);
      expect(html).toContain(`NACE division ${sector.code}`);
      expect(html).toContain("Sector classification is not a licence");
    }
    expect(sectionHead("/directory/sector/not-a-sector")).toBeNull();
  });
  it("names the company in its page title", () => {
    expect(companyHead({ slug: "acme-nicosia", company_name: "ACME LTD", city: "Nicosia" }).title).toBe("ACME LTD — Cyprus Company Profile | BusinessHub.cy");
  });
  it("puts registration number, city and status in the company title and description", () => {
    const h = companyHead({ slug: "a", company_name: "ACME LTD", city: "Limassol", registration_no: "HE12345", organisation_status: "Active" });
    expect(h.title).toBe("ACME LTD (HE12345) — Cyprus Company Profile | BusinessHub.cy");
    expect(h.description).toContain("Registration: HE12345. Status: Active. Limassol, Cyprus.");
  });
  it("marks the publish-time /search head as noindex, follow", () => {
    const html = buildPageHtml(TPL, SEARCH_PAGE_HEAD);
    expect(html).toContain('name="robots" content="noindex, follow"');
    expect(html).toContain('rel="canonical" href="https://bhubnetwork.com/search"');
  });
});

describe("company slug redirects", () => {
  it("redirects legacy placeholder and random-suffix company slugs to clean names", async () => {
    const { canonicalCompanySlug } = await import("../../supabase/functions/_shared/companySeo");
    expect(canonicalCompanySlug("nicosia-1027")).toBe("national-bank-of-greece-cyprus-limited-nicosia");
    expect(canonicalCompanySlug("efg-private-bank-limited-mnvjotll")).toBe("efg-private-bank-limited-nicosia");
    expect(canonicalCompanySlug("fai-comply-mnvjphaf")).toBe("fai-comply-nicosia");
    expect(canonicalCompanySlug("cyprus-development-bank-public-company-limited-mnvjoqzr")).toBe("cyprus-development-bank-public-company-limited-nicosia");
    expect(canonicalCompanySlug("bdo-limited-nicosia")).toBeNull();
  });
});
