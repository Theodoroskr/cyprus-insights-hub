import { describe, expect, it } from "vitest";
import { blogWeek, weeklyTopic, blogTopic, BLOG_TOPICS, blogPauseReason } from "../../supabase/functions/_shared/blogRules";
import { sectionHead, buildPageHtml } from "@/lib/pageHeads";
import { readerArticleMarkdown } from "@/lib/readerArticleMarkdown";
import { STATIC_ENTRIES } from "@/lib/sitemap";
describe("Cyprus business blog rules",()=>{
  it("keeps a single Cyprus-local week even across UTC Sunday night",()=>{
    expect(blogWeek(new Date("2026-12-20T23:00:00Z"))).toBe("2026-12-21");
    expect(blogWeek(new Date("2026-12-17T19:00:00Z"))).toBe("2026-12-14");
  });
  it("rotates the three requested topics across consecutive weeks",()=>{
    const topics=["2026-12-14","2026-12-21","2026-12-28"].map(w=>weeklyTopic(w).tag);
    expect(new Set(topics).size).toBe(3);expect(topics.sort()).toEqual(BLOG_TOPICS.map(t=>t.tag).sort());
  });
  it("rejects unknown topics",()=>{expect(blogTopic("not-a-topic")).toBeUndefined();expect(blogTopic("startup-guides")?.tag).toBe("Startup guides");});
  it.each([402,403,429])("stops automated drafts on denied credits/access/rate limits (%i)",status=>{
    expect(blogPauseReason(status)).not.toBe(blogPauseReason());expect(blogPauseReason(status)).toMatch(/resume|resuming/);
  });
});
describe("published blog search head",()=>{
  it("uses the blog canonical and the three requested topics",()=>{
    const head=sectionHead("/blog")!;const html=buildPageHtml('<html><head></head><body><div id="root"></div></body></html>',head);
    expect(html).toContain('rel="canonical" href="https://bhubnetwork.com/blog"');
    expect(head.bodyHtml).toContain("Local regulations");expect(head.bodyHtml).toContain("Market trends");expect(head.bodyHtml).toContain("Startup guides");
    expect(STATIC_ENTRIES.some(e=>e.path==="/blog")).toBe(true);
  });
});

describe("blog bibliography",()=>{
 it("preserves authored source links without disabling scraped-news cleanup",()=>{
 const body="This is an original practical guide for Cyprus businesses to understand the official sources and check their circumstances before acting.\n\n## Sources\n\n- [Official portal](https://www.businessincyprus.gov.cy/)";
 expect(readerArticleMarkdown(body,["Cyprus business blog"])).toContain("- [Official portal]");
 expect(readerArticleMarkdown(body,[])).not.toContain("- [Official portal]");
 });
});
