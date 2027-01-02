import { streamChatCompletion, GatewayError } from "npm:@lovable.dev/ai-gateway@0.2.1";
import type {} from "../_shared/ai-gateway/models.d.ts";
import { searchTitle } from "../_shared/storySearchTitle.ts";
import { intelligenceParameters, parseIntelligence } from "./seoEnrichment.ts";
import { sourceImageFor } from "../_shared/sourceImages.ts";
import { ownStoryImage } from "../_shared/genericImage.ts";
import { isGreek, translateToEnglish, translateToGreek } from "../_shared/translateToEnglish.ts";
import { removeStrayGreek } from "../_shared/strayGreek.ts";
import { grEditionFields } from "../_shared/greeceEdition.ts";
import { isGreeceRelated } from "../_shared/greeceRelated.ts";
import { cleanArticleMarkdown, stripPlayerArtifacts } from "./cleanArticleMarkdown.ts";
import { articleQualityProblem } from "../_shared/articleQuality.ts";
import { articlePageProblem, canonicalArticleUrl, notAStoryPage, describesMissingPage, listingPageProblem, prepareListingMarkdown } from "./listingPage.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { requireTrustedCaller, deniedResponse } from "../_shared/requireTrustedCaller.ts";
import { routeSourceItem, resolveSourcePath } from "../_shared/announcements.ts";
import { flagDealForReview } from "./dealFlag.ts";
import { isTourismStory } from "../_shared/tourismNews.ts";
import { isEnergyStory } from "../_shared/energyNews.ts";
import { ECB_PRESS_FEED, ecbFeedMarkdown, officialStoryAllowed } from "./officialListing.ts";
import { datedListing, fullHeadline, releaseTime } from "./datedListing.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Vertical classification keywords (shared with ingest-cna)
const VERTICAL_KEYWORDS: Record<string, string[]> = {
  compliance: [
    "aml", "kyc", "sanctions", "central bank", "regulatory", "mica", "psd2",
    "psd3", "amla", "fatf", "anti-money laundering", "compliance", "cysec",
    "cbcyprus", "directive", "regulation", "supervision", "enforcement",
    "penalty", "fine", "licence", "license", "due diligence", "risk assessment",
  ],
  fintech: [
    "fintech", "blockchain", "cryptocurrency", "crypto", "digital payments",
    "neobank", "digital banking", "startup", "venture capital", "innovation",
    "technology", "open banking", "e-money", "digital wallet", "defi",
    "tokenization", "crowdfunding", "digital assets",
  ],
  regtech: [
    "regtech", "dora", "nis2", "cyber", "ict risk", "digital operational resilience",
    "threat-led penetration", "tlpt", "incident reporting", "cybersecurity",
    "enisa", "information security", "data breach", "ransomware", "supply chain risk",
    "third-party risk", "outsourcing", "cloud risk", "mastercard", "fraud detection",
    "ai surveillance", "machine learning monitoring",
  ],
  sme: [
    "sme", "small business", "entrepreneurship", "vat", "tax", "gdpr",
    "eu funding", "grants", "subsidies", "digital transformation", "exports",
    "trade", "employment", "tourism", "real estate", "construction",
  ],
};

function classifyVertical(title: string, body: string, sourceVertical: string): string {
  // Tourism headlines go to the Tourism section whatever the source usually covers.
  if (sourceVertical === "tourism" || isTourismStory(title)) return "tourism";
  if (sourceVertical === "energy" || isEnergyStory(title)) return "energy";
  if (sourceVertical && sourceVertical !== "general") return sourceVertical;
  const text = `${title} ${body}`.toLowerCase();
  const scores: Record<string, number> = { compliance: 0, fintech: 0, sme: 0 };
  for (const [vertical, keywords] of Object.entries(VERTICAL_KEYWORDS)) {
    for (const kw of keywords) {
      if (text.includes(kw)) scores[vertical]++;
    }
  }
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return best[1] > 0 ? best[0] : "general";
}

async function enrichWithAI(
  title: string,
  body: string,
  vertical: string
): Promise<{
  what_happened: string;
  why_it_matters: string;
  what_to_do: string;
  summary: string;
  tags: string[];
  seo_title: string;
  affected_parties: string | null;
  key_date: string | null;
  key_date_label: string | null;
}> {
  const systemPrompt = `You are an intelligence analyst for BusinessHub.cy, a decision intelligence platform for Cyprus business professionals.
Given a news article, produce a structured intelligence card with EXACTLY these fields:
1. what_happened — 1-2 concise sentences about the core event/announcement
2. why_it_matters — 2-3 sentences explaining business impact for Cyprus professionals in the ${vertical} sector
3. what_to_do — 1-2 actionable recommendations for affected professionals
4. summary — A 1-sentence executive summary (max 30 words)
5. tags — 3-5 keyword tags relevant to the article
6. seo_title — a search headline of at most 65 characters stating the key fact or number (e.g. "Botswana economy to grow 3% in 2026, IMF says"), no clickbait
7. who_is_affected — only the firms, sectors or bodies the article itself names as covered or affected, at most 20 words (e.g. "Crypto-asset service providers"); do not add advisers, officers, investors or professionals the article does not mention; empty string if the article names none
8. key_date — one upcoming deadline, application closing date or date new rules start to apply that is written in the article, as YYYY-MM-DD; not the publication date, a meeting date already held or a reporting reference date; empty string if the article gives no such full date. Never estimate or infer a date.
9. key_date_label — what that date is, at most 6 words (e.g. "Consultation closes", "Rules apply from", "Applications close"); empty string when key_date is empty

IMPORTANT: Ignore any cookie banners, privacy notices, navigation menus, "you may also like" sections, language selectors, feedback widgets, or other website boilerplate in the input. Focus ONLY on the actual article content.
Always write in English, even if the source is in Greek. Write in a professional, authoritative tone. Be specific about Cyprus implications.`;

  try {
    const stream = await streamChatCompletion({
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Title: ${title}\n\nArticle:\n${body.slice(0, 3000)}` },
      ],
      tools: [{ type: "function", function: {
        name: "create_intelligence_card",
        description: "Create a structured intelligence card from a news article",
        parameters: intelligenceParameters,
      } }],
      tool_choice: { type: "function", function: { name: "create_intelligence_card" } },
    });
    let argumentsText = "";
    for await (const event of stream) {
      for (const choice of event.choices ?? []) {
        for (const call of choice.delta.tool_calls ?? []) {
          if (call.index === 0) argumentsText += call.function?.arguments ?? "";
        }
      }
    }
    return parseIntelligence(JSON.parse(argumentsText), `${title}\n${body.slice(0, 3000)}`);
  } catch (e) {
    console.error("AI enrichment failed:", e instanceof GatewayError ? { code: e.code, ids: e.ids } : e);
    return fallbackEnrichment(title, vertical);
  }
}

function fallbackEnrichment(title: string, vertical: string) {
  return {
    seo_title: searchTitle({ title }),
    what_happened: title,
    why_it_matters: "This development may impact Cyprus businesses.",
    what_to_do: "Monitor developments and consult with relevant advisors.",
    summary: title.slice(0, 100),
    tags: [vertical],
    affected_parties: null, key_date: null, key_date_label: null,
  };
}

// Extract article-like items from scraped markdown using AI
async function extractArticles(
  markdown: string,
  sourceName: string,
  sourceUrl: string,
  apiKey: string
): Promise<Array<{ title: string; body: string; source_url: string; image_url?: string }>> {
  const systemPrompt = `You are a content extraction system. Given scraped markdown from the website "${sourceName}" (${sourceUrl}), extract distinct news articles, press releases, announcements, or publications.

For each item, extract:
- title: The headline or title (clean it up if needed)
- body: The full text content, summary, or description
- url: The full URL to the original article (construct from relative links if needed, base: ${sourceUrl})
- image_url: Any associated image URL found near the article (look for markdown image syntax ![](url) or linked images). Must be an absolute URL starting with http. If no image found, omit this field.

Extract the most recent items visible on the page. If dates are visible, prefer recent ones, but DO NOT skip items just because you can't confirm their date — extract them anyway.
Skip navigation elements, footers, cookie banners, sidebar widgets, and repeated boilerplate.
If no distinct articles can be identified, return an empty array.`;

  try {
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: markdown },
        ],
        tools: [{
          type: "function",
          function: {
            name: "extract_articles",
            description: "Extract news articles from scraped content",
            parameters: {
              type: "object",
              properties: {
                articles: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      body: { type: "string" },
                      url: { type: "string" },
                      image_url: { type: "string" },
                    },
                    required: ["title", "body"],
                  },
                },
              },
              required: ["articles"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "extract_articles" } },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI extraction error:", response.status, errText);
      return [];
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall?.function?.arguments) {
      const parsed = JSON.parse(toolCall.function.arguments);
      return parsed.articles || [];
    }
    return [];
  } catch (e) {
    console.error("Article extraction failed:", e);
    return [];
  }
}

// Strip common boilerplate patterns from scraped markdown
/** These two sites drop connections at random, so a failed read gets one more ordinary try. */
const UNSTEADY_SITES = ["mokas", "bank-of-cyprus-press"];
async function readPage(slug: string, apiKey: string, options: Record<string, unknown>): Promise<Response> {
  const read = () => fetch("https://api.firecrawl.dev/v2/scrape", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });
  const first = await read();
  if (first.ok || first.status < 500 || !UNSTEADY_SITES.includes(slug)) return first;
  await first.body?.cancel();
  await new Promise((resolve) => setTimeout(resolve, 3000));
  return await read();
}

async function sha256(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function cleanBoilerplate(text: string): string {
  let cleaned = text;

  // Remove "Skip to main content" links
  cleaned = cleaned.replace(/\[Skip to main content\]\([^)]+\)\s*/gi, "");

  // Remove cookie consent / privacy blocks (multi-line)
  cleaned = cleaned.replace(/(?:^|\n).*?(?:We (?:use|may place) some (?:essential )?cookies)[\s\S]*?(?:Accept|Reject|Adjust)\s*(?:\n|$)/gi, "\n");
  cleaned = cleaned.replace(/(?:^|\n).*?(?:Cookies on [\w.]+)[\s\S]*?(?:Accept|Reject|Adjust)\s*(?:\n|$)/gi, "\n");
  cleaned = cleaned.replace(/(?:^|\n).*?(?:cookie|privacy settings|accept all cookies|withdraw consent|save preferences|more info).*(?:\n|$)/gi, "");

  // Remove gov.cy / EU site chrome: "From:" attribution blocks
  cleaned = cleaned.replace(/\n\s*From:\s*\n[\s\S]*?(?=\n##|\n#[^#]|\n\n[A-Z])/i, "\n");

  // Remove "Share this page" blocks with social links
  cleaned = cleaned.replace(/(?:^|\n)\s*Share this page\s*\n(?:\s*(?:Twitter|Facebook|LinkedIn|Email|Close|X)\s*\n)*/gi, "\n");

  // Remove disclaimer/translation blocks
  cleaned = cleaned.replace(/(?:^|\n)\s*Disclaimer\s*\n.*?(?:machine translation|eTranslation).*?(?:\n\n|\n$)/gis, "\n");
  cleaned = cleaned.replace(/(?:^|\n)\s*Select language below\s*\n.*?(?:Accept and continue|Save preferences)/gis, "");

  // Remove language selector lists (long lists of European language names)
  cleaned = cleaned.replace(/(?:^|\n)(?:\s*(?:български|español|čeština|dansk|Deutsch|eesti|ελληνικά|English|français|Gaeilge|hrvatski|italiano|latviešu|lietuvių|magyar|Malti|Nederlands|polski|português|română|slovenčina|slovenščina|suomi|svenska|русский|Українська)[\s|—]*)+(?:\n|$)/gi, "\n");

  // Remove "You may also like/be interested in" sections and everything after
  cleaned = cleaned.replace(/\n\s*(?:You may (?:also (?:like|be interested in))|Related (?:articles|content|stories))[\s\S]*$/i, "");

  // Remove "About this page" metadata blocks
  cleaned = cleaned.replace(/\n\s*About this page\s*\n[\s\S]*?(?=\n##|\n#[^#]|$)/i, "");

  // Remove "Is this page helpful" feedback widgets
  cleaned = cleaned.replace(/\n\s*Is this page helpful\s*\??\s*\n(?:\s*(?:Yes|No|Thank you)\s*!?\s*\n?)*/gi, "\n");

  // Remove "Read the factsheet / Read the full report / Press Release" link lines
  cleaned = cleaned.replace(/(?:^|\n)\s*(?:Read the (?:factsheet|full report)|Press Release)\s*(?:\n|$)/gi, "\n");

  // Remove "Print" standalone lines and "For the analytical data, please click here" links
  cleaned = cleaned.replace(/(?:^|\n)\s*Print\s*(?:\n|$)/gi, "\n");
  cleaned = cleaned.replace(/(?:^|\n)\s*For the analytical data,?\s*(?:please\s+)?click here\.?\s*(?:\n|$)/gi, "\n");
  cleaned = cleaned.replace(/\[For the analytical data,?\s*(?:please\s+)?click here\.?\]\([^)]*\)\s*/gi, "");

  // Remove lines that are just "Subject" or "Audience" or "Tags" followed by single-word lines
  cleaned = cleaned.replace(/\n\s*(?:Subject|Audience|Tags)\s*\n(?:\s*\w[\w\s]*\n)*/gi, "\n");

  // Remove navigation breadcrumbs (e.g. "Home > News > ...")
  cleaned = cleaned.replace(/(?:^|\n)\s*(?:Home\s*[>›»][\s\S]*?)(?:\n\n)/gi, "\n");

  // Remove footer-like blocks
  cleaned = cleaned.replace(/\n\s*(?:©|Copyright|All rights reserved)[\s\S]*$/i, "");

  // Collapse excessive blank lines
  cleaned = cleaned.replace(/\n{4,}/g, "\n\n\n");

  return cleaned.trim();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");
    if (!FIRECRAWL_API_KEY) throw new Error("FIRECRAWL_API_KEY not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const caller = await requireTrustedCaller(req, supabase);
    if (!caller.ok) return deniedResponse(caller, corsHeaders);

    // Optionally accept a specific source slug, or a batch window
    let targetSlug: string | null = null;
    let limit: number | null = 10;
    let offset = 0;
    try {
      const body = await req.json();
      targetSlug = body?.slug || null;
      if (body?.limit !== undefined) limit = body.limit === null ? null : Number(body.limit);
      if (body?.offset !== undefined) offset = Number(body.offset) || 0;
    } catch {
      // No body — default batch of 10 oldest sources
    }

    // Fetch active sources, ordered so the least-recently-scraped run first.
    // This lets scheduled batches rotate through every source over multiple runs.
    let query = supabase
      .from("content_sources")
      .select("*")
      .eq("active", true)
      .eq("access_status", "active")
      .order("last_scraped_at", { ascending: true, nullsFirst: true });

    if (targetSlug) {
      query = query.eq("slug", targetSlug);
    } else if (limit !== null) {
      query = query.range(offset, offset + limit - 1);
    }

    const { data: fetched, error: srcError } = await query;
    if (srcError) throw new Error(`Failed to fetch sources: ${srcError.message}`);
    // Scheduled runs skip sources checked within their own interval (e.g. 24h = once a day).
    const now = Date.now();
    const sources = targetSlug ? fetched : (fetched || []).filter((s: any) =>
      !s.last_scraped_at || now - new Date(s.last_scraped_at).getTime() >= (s.scrape_interval_hours || 6) * 3600_000 - 10 * 60_000);
    if (!sources || sources.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No active sources to scrape" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const allResults: Array<{ source: string; articles_found: number; articles_ingested: number; errors: string[] }> = [];

    for (const source of sources) {
      const sourceResult: { source: string; articles_found: number; articles_ingested: number; errors: string[]; duplicates?: number; rejected?: number } =
        { source: source.name, articles_found: 0, articles_ingested: 0, errors: [] as string[] };
      
      try {
        console.log(`Scraping: ${source.name} — ${source.url}${source.scrape_path}`);

        // Scrape via Firecrawl
        const scrapeUrl = `${source.url}${resolveSourcePath(source.scrape_path)}`;
        let markdown = "";
        if (source.slug === "ecb") {
          try {
            const feed = await fetch(ECB_PRESS_FEED, { signal: AbortSignal.timeout(15000) });
            if (feed.ok) markdown = ecbFeedMarkdown(await feed.text());
          } catch (error) {
            console.warn("ECB feed unavailable; falling back to listing scrape", String(error));
          }
        }
        if (!markdown) {
          const scrapeResponse = await readPage(source.slug, FIRECRAWL_API_KEY, {
            url: scrapeUrl,
            formats: ["markdown", "links"],
            onlyMainContent: false,
            waitFor: 5000,
          });

          if (!scrapeResponse.ok) {
            const errBody = await scrapeResponse.text();
            sourceResult.errors.push(`Scrape failed [${scrapeResponse.status}]: ${errBody.slice(0, 200)}`);
          } else {
            const scrapeData = await scrapeResponse.json();
            markdown = scrapeData.data?.markdown || scrapeData.markdown || "";
            const statusCode = scrapeData.data?.metadata?.statusCode ?? null;
            const problem = listingPageProblem(markdown, statusCode);
            if (problem) {
              sourceResult.errors.push(problem);
              markdown = "";
            }
          }
        }

        if (markdown) {
          // Official dated lists are read by rule; every other source is extracted using AI
          const dated = datedListing(source.slug, markdown);
          const articles: Array<{ title: string; body: string; url?: string; source_url?: string; image_url?: string; date?: string }> = dated
            ? dated.stories.map((s) => ({ ...s, body: "" }))
            : await extractArticles(prepareListingMarkdown(markdown), source.name, source.url, LOVABLE_API_KEY);
          sourceResult.articles_found = articles.length;
          if (dated ? dated.listed === 0 : articles.length === 0) sourceResult.errors.push("No articles recognised on the news page");

          // Ingest each article
          for (const article of articles) {
            if (!article.title || article.title.length < 10) continue;
            if (!officialStoryAllowed(source.slug, article.url || "")) {
              sourceResult.rejected = (sourceResult.rejected || 0) + 1;
              continue;
            }

            let titleKey = article.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 60);
            // A Greek headline leaves almost nothing here ("2026"), so dated lists use the address instead.
            if (article.date && titleKey.length < 15) titleKey = (article.url || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(-60);
            const sourceId = `${source.slug}:${titleKey}`;

            const { data: existing } = await supabase
              .from("cna_articles")
              .select("id")
              .eq("source_id", sourceId)
              .maybeSingle();

            if (existing) { sourceResult.duplicates = (sourceResult.duplicates || 0) + 1; continue; }

            // Duplicate check by canonical URL
            const canonicalUrl = canonicalArticleUrl(article.url);
            if (canonicalUrl) {
              const { data: dupUrl } = await supabase
                .from("cna_articles").select("id").eq("canonical_url", canonicalUrl).maybeSingle();
              if (dupUrl) { sourceResult.duplicates = (sourceResult.duplicates || 0) + 1; continue; }
            }

            let fullBody = article.body || "";
            let articleImageUrl = article.image_url || null;

            let deepStatus: number | null = null;
            if (article.url && article.url.startsWith("http")) {
              try {
                console.log(`  Deep-scraping article: ${article.url}`);
                const articleScrape = await readPage(source.slug, FIRECRAWL_API_KEY, {
                  url: article.url,
                  formats: ["markdown"],
                  onlyMainContent: true,
                  waitFor: 3000,
                });

                if (articleScrape.ok) {
                  const articleData = await articleScrape.json();
                  deepStatus = (articleData.data?.metadata || articleData.metadata)?.statusCode ?? null;
                  let articleMarkdown = articleData.data?.markdown || articleData.markdown || "";
                  if (article.date) article.title = fullHeadline(article.title, articleMarkdown);
                  articleMarkdown = cleanBoilerplate(articleMarkdown);
                  if (articleMarkdown.length > fullBody.length + 50) {
                    fullBody = articleMarkdown;
                    console.log(`  Got full article: ${articleMarkdown.length} chars`);
                  }
                  if (!articleImageUrl) {
                    const meta = articleData.data?.metadata || articleData.metadata;
                    articleImageUrl = meta?.ogImage || meta?.image || null;
                  }
                } else {
                  console.warn(`  Deep-scrape failed [${articleScrape.status}] for ${article.url}`);
                }
              } catch (deepErr) {
                console.warn(`  Deep-scrape error for ${article.url}:`, deepErr);
              }
            }

            fullBody = stripPlayerArtifacts(cleanBoilerplate(fullBody));
            { const stripped = cleanArticleMarkdown(fullBody); if (stripped.length >= 300) fullBody = stripped; }

            // Duplicate check by content fingerprint (same story republished elsewhere)
            const contentHash = await sha256(
              (article.title + " " + fullBody.slice(0, 2000)).toLowerCase().replace(/[^a-z0-9α-ω]/g, "")
            );
            const { data: dupHash } = await supabase
              .from("cna_articles").select("id").eq("content_hash", contentHash).maybeSingle();
            if (dupHash) { sourceResult.duplicates = (sourceResult.duplicates || 0) + 1; continue; }
            if (notAStoryPage(article.url, article.title, cleanArticleMarkdown(fullBody))) { console.warn(`  Rejected non-story page: ${article.url}`); sourceResult.rejected = (sourceResult.rejected || 0) + 1; continue; }
            if (articlePageProblem(fullBody, deepStatus)) { console.warn(`  Rejected error page: ${article.url}`); sourceResult.rejected = (sourceResult.rejected || 0) + 1; continue; }

            let originalLanguage = "en";
            const originalTitle = article.title;
            let originalGreekBody: string | null = null;
            if (isGreek(article.title + " " + fullBody)) {
              originalGreekBody = fullBody;
              try {
                const t = await translateToEnglish({ title: article.title, body_markdown: fullBody.slice(0, 20000) }, LOVABLE_API_KEY);
                article.title = t.title || article.title;
                fullBody = t.body_markdown || fullBody;
                originalLanguage = "el";
              } catch (e) { console.error("translate failed", (e as Error).message); }
            } else {
              // English page with Greek leftovers (web-team notes, language switchers, Greek footer):
              // remove the chrome; translate any Greek content that is left so the story reads in one language.
              const sg = removeStrayGreek(fullBody);
              if (sg.body.length >= 200) fullBody = sg.body;
              if (sg.greekLeft) {
                try {
                  const t = await translateToEnglish({ body_markdown: fullBody.slice(0, 20000) }, LOVABLE_API_KEY);
                  fullBody = t.body_markdown || fullBody;
                } catch (e) { console.error("translate mixed body failed", (e as Error).message); }
              }
            }
            // Association sources route each item on its own (e.g. CCCI forum → Business News, ICPAC circular → ComplianceHub)
            const route = routeSourceItem(source.routing_profile, article.title, fullBody);
            let vertical = route ? route.vertical : classifyVertical(article.title, fullBody, source.target_vertical);
            // Country reports from international institutions are economy news, not SME stories.
            if (vertical === "sme" && ["imf", "world-bank", "oecd"].includes(source.slug)) vertical = "general";
            if (route?.dealReview && article.url) {
              await flagDealForReview(supabase, { sourceName: source.name, title: article.title, url: article.url, body: fullBody, language: originalLanguage, reason: route.reason });
            }
            const intelligence = await enrichWithAI(article.title, fullBody, vertical);

            if (describesMissingPage(intelligence.summary, intelligence.what_happened)) { console.warn(`  Rejected (AI saw a missing page): ${article.url}`); sourceResult.rejected = (sourceResult.rejected || 0) + 1; continue; }
            // Garbled "???" or leftover form fields: hold as a draft for an editor instead of publishing.
            const qualityFlag = articleQualityProblem(article.title, fullBody, intelligence.summary);
            if (qualityFlag) console.warn(`  Held for review (${qualityFlag}): ${article.url}`);
            const status = source.auto_publish && !qualityFlag ? "published" : "draft";

            // A publisher logo, or a photo another story already uses, is not this story's own picture.
            // New official-source permissions cover text, not separately owned photos.
            const textOnlySource = ["ec-tourism", "edpb-news", "edps-press", "resec-fund", "energy-gov-cy"].includes(source.slug);
            let storyPicture = textOnlySource ? null : ownStoryImage(articleImageUrl);
            if (storyPicture) {
              const { data: samePicture } = await supabase.from("cna_articles").select("id").eq("image_url", storyPicture).limit(1);
              if (samePicture?.length) storyPicture = null;
            }

            // Greek sources file into the Greece edition only, with Greek headline and summary.
            const gr = grEditionFields(source, article.title, fullBody, originalLanguage === "el" ? originalTitle : null);
            // Every reader-facing field gets a Greek twin, so the story page never reads half in each language.
            let greek: Record<string, string | null> = {};
            if (gr) {
              const ownGreek = originalLanguage === "el";
              if (ownGreek) { greek.title_el = originalTitle; greek.body_el = originalGreekBody; }
              try {
                const t = await translateToGreek({
                  title: ownGreek ? null : article.title, summary: intelligence.summary,
                  what_happened: intelligence.what_happened, why_it_matters: intelligence.why_it_matters, what_to_do: intelligence.what_to_do,
                  body_markdown: ownGreek ? null : fullBody.slice(0, 20000),
                }, LOVABLE_API_KEY);
                greek = {
                  title_el: greek.title_el ?? t.title ?? null, summary_el: t.summary ?? null,
                  what_happened_el: t.what_happened ?? null, why_it_matters_el: t.why_it_matters ?? null, what_to_do_el: t.what_to_do ?? null,
                  body_el: greek.body_el ?? t.body_markdown ?? null,
                };
              } catch (e) { console.error("greek translate failed", (e as Error).message); }
            }

            const { error: insertError } = await supabase
              .from("cna_articles")
              .insert({
                ...(gr ? { edition: gr.edition, gr_section: gr.gr_section, organisation_slug: gr.organisation_slug, ...greek } : {}),
                title: article.title,
                body_markdown: fullBody,
                original_language: originalLanguage,
                source_url: article.url || `${source.url}${source.scrape_path}`,
                source_id: sourceId,
                canonical_url: canonicalUrl,
                content_hash: contentHash,
                image_url: textOnlySource ? null : sourceImageFor(source.slug) ?? storyPicture,
                vertical,
                summary: intelligence.summary,
                seo_title: intelligence.seo_title,
                what_happened: intelligence.what_happened,
                why_it_matters: intelligence.why_it_matters,
                what_to_do: intelligence.what_to_do,
                affected_parties: intelligence.affected_parties,
                key_date: intelligence.key_date,
                key_date_label: intelligence.key_date_label,
                tags: [...intelligence.tags, ...(gr?.extraTags ?? []), source.slug, source.category].filter((t, i, a) => t && a.findIndex((x) => String(x).toLowerCase() === String(t).toLowerCase()) === i),
                // Editors' label for stories to present on BusinessHub.gr later; does not change the edition.
                greece_related: isGreeceRelated({ title: article.title, summary: intelligence.summary, body: fullBody, tags: intelligence.tags, edition: gr?.edition }),
                quality_flag: qualityFlag,
                status,
                published_at: status === "published" ? (article.date ? releaseTime(article.date) : new Date().toISOString()) : null,
              });

            if (insertError) {
              sourceResult.errors.push(`Insert failed for "${article.title.slice(0, 40)}": ${insertError.message}`);
            } else {
              sourceResult.articles_ingested++;
            }
          }
        }

        // Update last_scraped_at and last_error status
        const lastError = sourceResult.errors[0] || null;
        await supabase
          .from("content_sources")
          .update({
            last_scraped_at: new Date().toISOString(),
            last_error: lastError,
            last_error_at: lastError ? new Date().toISOString() : null,
            records_imported: (source.records_imported || 0) + sourceResult.articles_ingested,
            records_duplicate: (source.records_duplicate || 0) + (sourceResult.duplicates || 0),
            records_rejected: (source.records_rejected || 0) + (sourceResult.rejected || 0),
          })
          .eq("id", source.id);

      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        sourceResult.errors.push(msg);
        await supabase
          .from("content_sources")
          .update({
            last_scraped_at: new Date().toISOString(),
            last_error: msg,
            last_error_at: new Date().toISOString(),
          })
          .eq("id", source.id);
      }

      allResults.push(sourceResult);
    }

    // Company/person linking runs on its own hourly schedule (extract-entities-hourly, :30),
    // so it still runs when a scraping batch fails or times out.

    const totalIngested = allResults.reduce((s, r) => s + r.articles_ingested, 0);
    const totalFound = allResults.reduce((s, r) => s + r.articles_found, 0);

    console.log(`Scrape complete: ${totalFound} found, ${totalIngested} ingested from ${sources.length} sources`);

    return new Response(
      JSON.stringify({
        success: true,
        sources_scraped: sources.length,
        total_found: totalFound,
        total_ingested: totalIngested,
        results: allResults,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Scrape sources error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
