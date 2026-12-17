import { describe, expect, it } from "vitest";
import { DIRECTORY_CITIES, cityPath, citySeo, directoryCity } from "@/lib/directoryCities";
import { sectionHead, buildPageHtml } from "@/lib/pageHeads";
import { STATIC_ENTRIES } from "@/lib/sitemap";

describe("district directory pages", () => {
  it("every district has a keyword-led title and a description of search-listing length", () => {
    for (const c of DIRECTORY_CITIES) {
      const seo = citySeo(c);
      expect(seo.title).toBe(`Companies in ${c.label}, Cyprus — Company Search & Directory`);
      expect(seo.title.length).toBeLessThanOrEqual(60);
      expect(seo.description).toContain(`companies in ${c.label}, Cyprus`);
      expect(seo.description.length).toBeLessThanOrEqual(170);
    }
  });
  it("states a company count only when one is known", () => {
    const limassol = directoryCity("limassol")!;
    expect(citySeo(limassol, 17497).description).toMatch(/^Search 17,497 companies in Limassol/);
    expect(citySeo(limassol, 0).description).toMatch(/^Search companies in Limassol/);
  });
  it("the published page carries its own canonical, heading and links to the other districts", () => {
    const head = sectionHead("/directory/city/limassol")!;
    const html = buildPageHtml('<html><head><title>x</title></head><body><div id="root"></div></body></html>', head);
    expect(html).toContain('rel="canonical" href="https://bhubnetwork.com/directory/city/limassol"');
    expect(html).toContain("<h1>Companies in Limassol, Cyprus</h1>");
    expect(html).toContain('href="/directory/city/nicosia"');
    expect(html).not.toContain('href="/directory/city/limassol">');
    expect(html).toContain('href="/directory/sector/financial-services"');
  });
  it("an unknown district gets no page of its own", () => {
    expect(directoryCity("atlantis")).toBeUndefined();
    expect(sectionHead("/directory/city/atlantis")).toBeNull();
  });
  it("the directory front page links every district and the sitemap lists them", () => {
    const body = sectionHead("/directory")!.bodyHtml!;
    const paths = STATIC_ENTRIES.map((e) => e.path);
    for (const c of DIRECTORY_CITIES) { expect(body).toContain(`href="${cityPath(c)}"`); expect(paths).toContain(cityPath(c)); }
  });
});
