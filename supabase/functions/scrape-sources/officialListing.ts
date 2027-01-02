/** The ECB publishes a structured feed; use it instead of its script-driven index. */
export const ECB_PRESS_FEED = "https://www.ecb.europa.eu/rss/press.html";

/** The tourism index also links to evergreen tools: only dated news belongs here. */
export function officialStoryAllowed(slug: string, raw: string): boolean {
  if (slug !== "ec-tourism") return true;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && (
      (url.hostname === "transport.ec.europa.eu" && /^\/(?:news-events\/)?news\/.+-\d{4}-\d{2}-\d{2}_en$/.test(url.pathname)) ||
      (url.hostname === "smart-tourism-capital.ec.europa.eu" && /^\/press\/news\/.+-\d{4}-\d{2}-\d{2}_en$/.test(url.pathname))
    );
  } catch { return false; }
}

function xmlText(value: string): string {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&").trim();
}

/** Only official ECB story URLs enter the normal extraction and enrichment pipeline. */
export function ecbFeedMarkdown(xml: string): string {
  const items = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];
  return items.slice(0, 30).flatMap((item) => {
    const field = (name: string) => xmlText(item.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)<\\/${name}>`, "i"))?.[1] || "");
    const title = field("title");
    let url: URL;
    try { url = new URL(field("link")); } catch { return []; }
    if (!title || url.protocol !== "https:" || url.hostname !== "www.ecb.europa.eu" || !url.pathname.replace(/\/{2,}/g, "/").startsWith("/press/")) return [];
    url.pathname = url.pathname.replace(/\/{2,}/g, "/");
    const date = field("pubDate");
    return [`## ${title.replace(/[\r\n]+/g, " ")}\nSource: ${url.href}\nPublished: ${date}\n`];
  }).join("\n");
}