import { describe, expect, it } from "vitest";
import { ecbFeedMarkdown, officialStoryAllowed } from "../../supabase/functions/scrape-sources/officialListing";

describe("official ECB listing", () => {
  it("preserves the title, release date and canonical official story link", () => {
    const output = ecbFeedMarkdown('<rss><item><title>Capital &amp; supervision</title><link>https://www.ecb.europa.eu//press/pr/date/2026/html/release.en.html</link><pubDate>Mon, 21 Dec 2026 12:00:00 +0100</pubDate></item></rss>');
    expect(output).toContain("Capital & supervision");
    expect(output).toContain("https://www.ecb.europa.eu/press/pr/date/2026/html/release.en.html");
    expect(output).toContain("Mon, 21 Dec 2026 12:00:00 +0100");
  });
  it("rejects external, insecure, non-story and missing links", () => {
    for (const url of ["https://attacker.test/press/story", "http://www.ecb.europa.eu/press/story", "https://www.ecb.europa.eu/", ""]) {
      expect(ecbFeedMarkdown(`<item><title>Some release</title><link>${url}</link></item>`)).toBe("");
    }
  });
  it("supports CDATA and empty feeds without fabricating stories", () => {
    expect(ecbFeedMarkdown('<item><title><![CDATA[A policy update]]></title><link>https://www.ecb.europa.eu/press/pr/story.html</link></item>')).toContain("A policy update");
    expect(ecbFeedMarkdown("<rss><channel/></rss>")).toBe("");
  });
});

describe("official tourism stories", () => {
  it("accepts dated Commission news but rejects overview pages and outside sites", () => {
    expect(officialStoryAllowed("ec-tourism", "https://transport.ec.europa.eu/news/tourism-cooperation-framework-2026-12-08_en")).toBe(true);
    expect(officialStoryAllowed("ec-tourism", "https://transport.ec.europa.eu/news-events/news/european-commission-signs-tourism-cooperation-framework-un-tourism-2026-12-08_en")).toBe(true);
    expect(officialStoryAllowed("ec-tourism", "https://smart-tourism-capital.ec.europa.eu/press/news/european-commission-announces-shortlisted-cities-european-capitals-tourism-2027-2026-09-08_en")).toBe(true);
    for (const url of ["https://transport.ec.europa.eu/tourism_en", "https://smart-tourism-capital.ec.europa.eu/index_en", "https://transport.ec.europa.eu/tourism/code-conduct_en", "https://attacker.test/news/example-2026-12-08_en"]) {
      expect(officialStoryAllowed("ec-tourism", url)).toBe(false);
    }
    expect(officialStoryAllowed("edpb-news", "https://www.edpb.europa.eu/news/news/2026/release_en")).toBe(true);
  });
});