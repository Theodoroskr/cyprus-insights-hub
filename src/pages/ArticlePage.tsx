import { NoIndex } from "@/components/NoIndex";
import { StoryMeta } from "@/components/StoryMeta";
import { isInternationalStory, INTERNATIONAL_LABEL } from "@/lib/storyOrigin";
import { articleImage, FALLBACK_IMAGE } from "@/lib/fallbackImage";
import { SOCIAL_SAME_AS } from "@/config/social";
import { useEffect, useState, useMemo, useRef } from "react";
import { SEOHead } from "@/components/SEOHead";
import { SITE_URL, canonicalUrl } from "@/lib/seo";
import { previewImage } from "@/lib/storyPreview";
import { searchTitle, publicTags } from "@/lib/storySeo";

const SECTION_HREF: Record<string, string> = { compliance: "/compliance", fintech: "/fintech", regtech: "/regtech", sme: "/sme", tourism: "/explore/news", energy: "/energy", general: "/news" };
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AdSlot } from "@/components/banners/AdSlot";
import { groupArticleImages } from "@/lib/groupArticleImages";
import { StoryVideo } from "@/components/StoryVideo";
import { storyImage, listImage } from "@/lib/fallbackImage";
import { earlyStory, clearEarlyStory } from "@/lib/earlyStory";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import { articlePath } from "@/lib/articleUrl";
import { articleShareHref } from "@/lib/socialShare";
import { ArticleJobs } from "@/components/jobs/LatestJobs";
import { RelatedFunding } from "@/components/funding/RelatedFunding";
import { StoryBriefingSignup } from "@/components/StoryBriefingSignup";
import { useQuery } from "@tanstack/react-query";
import { articleTopics, relatedTopicFilter, pickJourneyStories, journeyStoryHref } from "@/lib/articleJourney";
import { ArticleNextSteps } from "@/components/article/ArticleNextSteps";
import { FeaturedCompaniesShare } from "@/components/article/FeaturedCompaniesShare";
import { StoryCallouts } from "@/components/article/StoryCallouts";
import { ArrowLeft, Calendar, Zap, Target, Lightbulb, ExternalLink, Bookmark, Twitter, Linkedin, Facebook, Mail, MessageCircle, Flame, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BLOG_TAG } from "../../supabase/functions/_shared/blogRules";
import { readerArticleMarkdown } from "@/lib/readerArticleMarkdown";
import { cleanedWordCount } from "@/lib/cleanArticleMarkdown";
import { estimateReadingTime } from "@/lib/readingTime";
import { supabase } from "@/integrations/supabase/client";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { PRESS_RELEASE_TAG } from "@/lib/manualStory";
import { ANALYSIS_LABELS, GR_DOMAIN_LIVE, GR_SECTIONS, greeceUrl, grHref, onGrHost } from "@/lib/edition";
import { PinSiteLang, saveSiteLang, savedSiteLang } from "@/lib/siteLang";
import { hasGreekText, storyLanguage, storyText, type StoryLang } from "@/lib/storyLanguage";

interface Article {
  id: string;
  title: string;
  seo_title?: string | null;
  summary: string | null;
  what_happened: string | null;
  why_it_matters: string | null;
  what_to_do: string | null;
  body_markdown: string | null;
  image_url: string | null;
  video_url?: string | null;
  vertical: "compliance" | "fintech" | "regtech" | "sme" | "general" | "tourism" | "energy";
  published_at: string | null;
  source_url: string | null;
  tags: string[] | null;
  original_language?: string | null;
  updated_at?: string | null;
  edition?: string[] | null;
  title_el?: string | null;
  summary_el?: string | null;
  body_el?: string | null;
  what_happened_el?: string | null;
  why_it_matters_el?: string | null;
  what_to_do_el?: string | null;
  gr_section?: string | null;
  affected_parties?: string | null;
  key_date?: string | null;
  key_date_label?: string | null;
}

const verticalLabel: Record<string, string> = {
  compliance: "Compliance & RegTech",
  fintech: "FinTech & Digital Finance",
  sme: "SME & Business",
  general: "Business Intelligence",
  regtech: "RegTech & ICT Risk",
  tourism: "Tourism & Hospitality",
};

const verticalColor: Record<string, string> = {
  compliance: "bg-compliance/15 text-compliance border-compliance/20",
  fintech: "bg-fintech/15 text-fintech border-fintech/20",
  sme: "bg-secondary/15 text-secondary border-secondary/20",
  general: "bg-secondary/15 text-secondary border-secondary/20",
  regtech: "bg-regtech/15 text-regtech border-regtech/20",
  tourism: "bg-tourism/15 text-tourism border-tourism/20",
};

export default function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const topicKey = article ? articleTopics(article).join(",") : "";
  const relatedQuery = useQuery({
    queryKey: ["article-read-next", id, article?.id, topicKey, article?.vertical, article?.edition],
    enabled: !!article && article.id === id,
    queryFn: async () => {
      if (!article) return [];
      let query = supabase.from("cna_articles")
        .select("id,title,title_el,summary,summary_el,what_happened,what_happened_el,image_url,vertical,published_at,tags,source_id,reading_minutes,edition")
        .eq("status", "published").lte("published_at", new Date().toISOString())
        .neq("id", article.id);
      const topics = articleTopics(article);
      if (topics.length) query = query.or(relatedTopicFilter(topics));
      else query = query.eq("vertical", article.vertical).overlaps("edition", article.edition ?? ["cy"]);
      const { data, error } = await query.order("published_at", { ascending: false }).order("id").limit(topics.length ? 80 : 24);
      if (error) throw error;
      return pickJourneyStories(article, data ?? [], 8);
    },
  });
  const related = relatedQuery.data ?? [];
  const { user } = useAuth();
  const [bookmarked, setBookmarked] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [langChoice, setLangChoiceState] = useState<StoryLang | null>(null);
  const setLangChoice = (l: StoryLang) => { try { localStorage.setItem("gr-lang", l); } catch { /* ignore */ } saveSiteLang(l); setLangChoiceState(l); };
  const [mostRead, setMostRead] = useState<{ article_id: string; title: string }[]>([]);
  const viewTracked = useRef(false);
  const articleRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Show the headline in the address bar: /article/<id>/<headline>.
  useEffect(() => {
    // Only rewrite once the loaded story matches the address; while the next
    // story is loading, `article` still holds the previous one.
    if (!article || article.id !== id) return;
    const want = articlePath(article.id, article.title);
    if (location.pathname !== want) navigate(want + location.search + location.hash, { replace: true });
  }, [article, id, location.pathname, location.search, location.hash, navigate]);

  // Track view via IntersectionObserver — fires once when article content is visible
  useEffect(() => {
    if (!article || viewTracked.current) return;
    const el = articleRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !viewTracked.current) {
          viewTracked.current = true;
          const hash = sessionStorage.getItem("bh_viewer") || Math.random().toString(36).slice(2);
          if (!sessionStorage.getItem("bh_viewer")) sessionStorage.setItem("bh_viewer", hash);
          supabase.from("article_views").insert({ article_id: article.id, viewer_hash: hash }).then(() => {});
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [article]);

  useEffect(() => {
    if (!id) return;
    let stale = false;
    viewTracked.current = false;
    setLangChoiceState(null);
    setLoading(true);
    const query = () => supabase.from("cna_articles").select("*").eq("id", id).single().then(({ data }) => data);
    // A story opened directly was already requested by index.html while the app downloaded; drafts fall back to the signed-in query.
    const early = earlyStory(id);
    (early ? early.then((row) => row ?? query()) : query())
      .then((data) => {
        if (stale) return;
        clearEarlyStory();
        if (data) {
          setArticle(data as Article);
        }
        setLoading(false);
      });
    return () => { stale = true; };
  }, [id]);

  useEffect(() => {
    supabase.rpc("get_most_read_articles", { _limit: 5 }).then(({ data }) => data && setMostRead(data as any));
  }, []);

  useEffect(() => {
    if (user && article) {
      supabase
        .from("saved_items")
        .select("id")
        .match({ user_id: user.id, item_type: "article", item_id: article.id })
        .then(({ data }) => {
          if (data && data.length > 0) setBookmarked(true);
        });
    }
  }, [user, article]);

  const toggleBookmark = async () => {
    if (!user || !article) return;
    if (bookmarked) {
      await supabase.from("saved_items").delete().match({ user_id: user.id, item_type: "article", item_id: article.id });
    } else {
      await supabase.from("saved_items").insert({
        user_id: user.id, item_type: "article", item_id: article.id,
        item_title: (article.what_happened || article.title).slice(0, 80),
      });
    }
    setBookmarked(!bookmarked);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <TopNavigation onSearch={() => {}} />
        <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Loading article…</div>
        <Footer />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-background">
        <NoIndex />
        <TopNavigation onSearch={() => {}} />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-serif font-bold mb-4">Article not found</h1>
          <Link to="/">
            <Button variant="outline" className="gap-2"><ArrowLeft className="h-4 w-4" /> Back to Home</Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // On the Greece edition the reader's EL/EN choice (shared with the Greece pages) carries over.
  const greekSite = onGrHost() || !(article.edition ?? ["cy"]).includes("cy");
  const urlLang = new URLSearchParams(location.search).get("lang");
  // An explicit ?lang= (e.g. from a Greek Facebook post) wins on every edition.
  const saved = (urlLang === "en" || urlLang === "el" ? urlLang : savedSiteLang() ?? (greekSite ? localStorage.getItem("gr-lang") : null)) as StoryLang | null;
  const lang = storyLanguage(article, langChoice ?? saved, greekSite);
  const date = article.published_at
    ? new Date(article.published_at).toLocaleDateString(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "";
  const tx = storyText(article, lang);
  const isEl = lang === "el";
  const greekOnly = !(article.edition ?? ["cy"]).includes("cy");
  const canSwitch = hasGreekText(article);
  // Use the editor's English search headline on the page too; the source title still owns the URL.
  const headline = (isEl || article.tags?.includes(BLOG_TAG) ? tx.title : searchTitle({ title: tx.title, seo_title: article.seo_title })) || (tx.what_happened || "").split(/(?<=\.)\s/)[0];
  const source = article.source_url ? new URL(article.source_url).hostname.replace(/^www\./, "") : null;
  const cleanBody = readerArticleMarkdown(tx.body_markdown, article.tags);
  const heroSrc = storyImage(article.image_url, article.vertical, article.id, article.body_markdown, article.title, article.summary);
  const hasBody = cleanedWordCount(cleanBody) >= 60;
  const readTime = estimateReadingTime(tx.what_happened, tx.why_it_matters, tx.what_to_do, hasBody ? cleanBody : tx.summary);
  const isLong = cleanBody.length > 2500;
  const shareText = encodeURIComponent(headline);
  // Greece-only stories belong to businesshub.gr once it is live; everything else to businesshub.cy.
  const ownUrl = greekOnly && (GR_DOMAIN_LIVE || onGrHost()) ? greeceUrl(articlePath(article.id, article.title), true) : canonicalUrl(articlePath(article.id, article.title));
  if (greekOnly && GR_DOMAIN_LIVE && !onGrHost() && typeof window !== "undefined" && window.location.hostname.endsWith("businesshub.cy")) {
    const destination = new URL(ownUrl);
    for (const [key, value] of new URLSearchParams(location.search)) destination.searchParams.set(key, value);
    destination.hash = location.hash;
    window.location.replace(destination.toString());
  }
  const shareUrl = encodeURIComponent(ownUrl);
  const socialShareUrl = new URL(ownUrl);
  socialShareUrl.searchParams.set('lang', lang);

  const cards = [
    { key: "what", text: tx.what_happened, label: ANALYSIS_LABELS[lang][0], Icon: Zap, tone: "secondary" },
    { key: "why", text: tx.why_it_matters, label: ANALYSIS_LABELS[lang][1], Icon: Target, tone: "destructive" },
    { key: "do", text: tx.what_to_do, label: ANALYSIS_LABELS[lang][2], Icon: Lightbulb, tone: "success" },
  ].filter((c) => c.text);
  const toneClass: Record<string, string> = {
    secondary: "border-secondary text-secondary",
    destructive: "border-destructive text-destructive",
    success: "border-success text-success",
  };

  return (
    <div className="min-h-screen bg-background broadsheet-reader">
      <PinSiteLang lang={lang} />
      <SEOHead
        title={isEl ? headline : searchTitle({ title: headline, seo_title: (article as any).seo_title })}
        description={tx.summary || tx.why_it_matters || ""}
        path={articlePath(article.id, article.title)}
        canonical={ownUrl}
        image={article.image_url ? previewImage(article) : (heroSrc.startsWith("http") ? heroSrc : `${SITE_URL}${heroSrc}`)}
        vertical={article.vertical}
        type="article"
        breadcrumbs={[
          { name: "Home", href: "/" },
          { name: article.tags?.includes(BLOG_TAG) ? "Cyprus Business Blog" : verticalLabel[article.vertical] || "News", href: article.tags?.includes(BLOG_TAG) ? "/blog" : SECTION_HREF[article.vertical] || "/news" },
          { name: headline.slice(0, 110), href: articlePath(article.id, article.title) },
        ]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: headline.slice(0, 110),
          description: tx.summary || undefined,
          inLanguage: isEl ? "el" : "en",
          datePublished: article.published_at || undefined,
          dateModified: article.updated_at || article.published_at || undefined,
          image: heroSrc.startsWith("http") ? [heroSrc] : [`${SITE_URL}${heroSrc}`],
          articleSection: verticalLabel[article.vertical] || article.vertical,
          keywords: publicTags(article.tags).join(", ") || undefined,
          abstract: tx.why_it_matters || undefined,
          audience: !isEl && article.affected_parties ? { "@type": "Audience", audienceType: article.affected_parties } : undefined,
          mainEntityOfPage: canonicalUrl(articlePath(article.id, article.title)),
          isBasedOn: article.source_url || undefined,
          author: { "@type": "Organization", name: "BusinessHub.cy", url: `${SITE_URL}/` },
          publisher: {
            "@type": "Organization",
            name: "BusinessHub.cy",
            url: `${SITE_URL}/`,
            logo: { "@type": "ImageObject", url: `${SITE_URL}/apple-touch-icon.png` },
            sameAs: SOCIAL_SAME_AS,
          },
        }}
      />
      <TopNavigation onSearch={() => {}} />

      <main lang={isEl ? "el" : "en"} className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <Link to={article.tags?.includes(BLOG_TAG) ? "/blog" : greekOnly || onGrHost() ? grHref("/greece") : "/"} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" /> {isEl ? "Πίσω" : "Back"}
            </Link>
            {canSwitch && (
              <div className="flex gap-2 text-xs" aria-label="Language">
                <button onClick={() => setLangChoice("en")} className={!isEl ? "font-bold" : "text-muted-foreground"}>EN</button>
                <button onClick={() => setLangChoice("el")} className={isEl ? "font-bold" : "text-muted-foreground"}>EL</button>
              </div>
            )}
          </div>

          <div className="border-b-4 border-double border-foreground pb-2 mb-6 flex flex-wrap items-end justify-between gap-2" data-testid="reader-masthead">
            <Link to={greekOnly || onGrHost() ? grHref("/greece") : "/"} className="font-serif text-2xl md:text-3xl font-black">BHub Network</Link>
            <span className="font-sans text-[11px] uppercase tracking-widest">{isEl ? "Εσωτερικές σελίδες" : "Inside pages"}{date ? ` · ${date}` : ""}</span>
          </div>
          {/* Header */}
          <header className="max-w-4xl mb-8 border-b border-foreground pb-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground mb-4">
              {greekOnly ? (
                <Badge variant="outline" className={verticalColor.general}>
                  {(() => { const g = GR_SECTIONS.find((x) => x.slug === article.gr_section); return g ? (isEl ? g.el : g.en) : "Greece Edition"; })()}
                </Badge>
              ) : (
                <Badge variant="outline" className={verticalColor[article.vertical] || verticalColor.general}>
                  {verticalLabel[article.vertical] || article.vertical}
                </Badge>
              )}
              {!greekOnly && isInternationalStory(article) && <Badge variant="outline">{isEl ? "Διεθνή" : INTERNATIONAL_LABEL}</Badge>}
              {article.tags?.includes(PRESS_RELEASE_TAG) && <Badge variant="secondary">{isEl ? "Δελτίο Τύπου" : "Press release"}</Badge>}
              {source && <span className="font-medium text-foreground">{source}</span>}
              {date && <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{date}</span>}
              <span>{isEl ? readTime.replace("min read", "λεπτά ανάγνωσης") : readTime}</span>
            </div>
            <h1 className="text-[1.75rem] sm:text-3xl md:text-4xl lg:text-6xl font-serif font-black text-foreground leading-[1.05] mb-4 break-words">
              {headline}
            </h1>
            {tx.summary && (
              <p className="text-lg md:text-xl text-muted-foreground font-source-serif italic leading-relaxed break-words">{tx.summary}</p>
            )}
          </header>

          <StoryVideo url={article.video_url} title={headline} />

          {(
            <figure className="mb-10">
              <img src={heroSrc} alt={headline} {...{ fetchpriority: "high" }} decoding="async" data-vertical={article.vertical} data-seed={article.id} onLoad={(e) => { const im = e.currentTarget; const r = im.naturalWidth / (im.naturalHeight || 1); if (im.naturalWidth < 480 || r > 2.4) im.classList.add("img-contain"); else if (r < 0.9) im.classList.add("img-portrait"); else if (r < 1.1) im.classList.add("img-square"); }} className="w-full max-w-3xl mx-auto aspect-[16/9] object-cover rounded-lg bg-muted [&.img-contain]:object-contain [&.img-contain]:max-h-[240px] [&.img-contain]:p-6 [&.img-portrait]:object-[50%_55%] [&.img-square]:object-contain" />
              {article.image_url && source && <figcaption className="text-xs text-muted-foreground mt-2">{isEl ? "Εικόνα" : "Image"}: {source}</figcaption>}
            </figure>
          )}

          <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-10">
            {/* Article column */}
            <article ref={articleRef} className="min-w-0">
              {!isEl && (article.affected_parties || (article.key_date && article.key_date_label)) && (
                <dl data-testid="key-facts" className="mb-8 grid gap-3 border-y border-border py-4 sm:grid-cols-2">
                  {article.affected_parties && (
                    <div>
                      <dt className="section-label mb-1">Who is affected</dt>
                      <dd className="text-sm text-foreground">{article.affected_parties}</dd>
                    </div>
                  )}
                  {article.key_date && article.key_date_label && (
                    <div>
                      <dt className="section-label mb-1">{article.key_date_label}</dt>
                      <dd className="text-sm text-foreground"><time dateTime={article.key_date}>{new Date(`${article.key_date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time></dd>
                    </div>
                  )}
                </dl>
              )}
              {cards.length > 0 && (
                <h2 className="section-label mb-4">{isEl ? "Ανάλυση BusinessHub" : "BusinessHub analysis"}</h2>
              )}
              {cards.length > 0 && (
                <div className="grid gap-4 mb-10">
                  {cards.map(({ key, text, label, Icon, tone }) => (
                    <div key={key} className={`border-l-4 pl-5 py-1 ${toneClass[tone].split(" ")[0]}`}>
                      <div className={`flex items-center gap-2 mb-1.5 ${toneClass[tone].split(" ")[1]}`}>
                        <Icon className="h-4 w-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
                      </div>
                      <p className="text-foreground leading-relaxed break-words">{text}</p>
                    </div>
                  ))}
                </div>
              )}

              {hasBody ? (
                <div className="mb-10">
                  <h2 className="section-label mb-4">{isEl ? "Πλήρες κείμενο" : "Full article"}</h2>
                  <div className={`relative ${isLong && !expanded ? "max-h-[900px] overflow-hidden" : ""}`}>
                    <div className="reader-body prose prose-base sm:prose-lg max-w-[68ch] text-foreground break-words prose-headings:font-serif prose-a:text-secondary prose-a:[overflow-wrap:anywhere] prose-img:rounded-lg prose-img:max-w-full prose-img:h-auto prose-pre:overflow-x-auto prose-table:block prose-table:overflow-x-auto">
                      {groupArticleImages(cleanBody, heroSrc).map((seg, i) =>
                        seg.type === "text" ? (
                          <div key={i}>
                            <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ img: () => null }}>{seg.markdown}</ReactMarkdown>
                            {i === 0 && <div className="not-prose my-8"><AdSlot size="leaderboard" slotId="article-inline" /></div>}
                          </div>
                        ) : null /* Newspaper reader: only the main picture; scraped in-text pictures were often repeats or unrelated. */
                      )}
                    </div>
                    {isLong && !expanded && (
                      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-background to-transparent" />
                    )}
                  </div>
                  {isLong && !expanded && (
                    <Button variant="outline" className="mt-4 gap-2" onClick={() => setExpanded(true)}>
                      {isEl ? "Συνέχεια" : "Continue reading"} <ChevronDown className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ) : null}

              {article.original_language === "el" && !isEl && (
                <p className="text-sm text-muted-foreground italic mb-3">Translated from Greek.</p>
              )}
              {article.source_url && (
                <a href={article.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex">
                  <Button variant={hasBody ? "ghost" : "default"} className="gap-2 mb-10">
                    <ExternalLink className="h-4 w-4" />
                    {isEl ? (hasBody ? `Πρωτότυπο στο ${source}` : `Ολόκληρη η ανακοίνωση στο ${source}`) : hasBody ? `Read original at ${source}` : `Read the full release at ${source}`}
                  </Button>
                </a>
              )}
              <StoryCallouts story={{ title: `${article.title ?? ""} ${headline}`, tags: article.tags, body: cleanBody }} greek={isEl} />
              <FeaturedCompaniesShare articleId={article.id} storyUrl={ownUrl} title={headline} greek={isEl} />
              <ArticleNextSteps story={article} lang={lang} />
              {relatedQuery.isError && <p className="mb-6 text-sm text-muted-foreground">{isEl ? "Οι σχετικές ειδήσεις δεν είναι διαθέσιμες αυτή τη στιγμή." : "Related stories are unavailable right now."}</p>}
              {related.length > 0 && (
                <section aria-labelledby="read-next" className="mb-10 rounded-xl border border-border bg-card p-5">
                  <h2 id="read-next" className="section-label mb-4">{isEl ? "Σχετικές ειδήσεις · Διαβάστε επίσης" : "Related stories · Read next"}</h2>
                  <Link to={journeyStoryHref(related[0], lang)} className="group flex gap-4 mb-4">
                    <img src={listImage(related, 0)} alt="" className="w-28 h-20 sm:w-40 sm:h-24 rounded-md object-cover shrink-0" />
                    <span className="min-w-0"><StoryMeta story={related[0]} locale={isEl ? "el-GR" : "en-GB"} /><span className="font-serif font-bold text-lg leading-snug group-hover:text-secondary transition-colors line-clamp-3">{(isEl ? related[0].title_el || related[0].title : related[0].title) || related[0].what_happened}</span></span>
                  </Link>
                  <ul className="divide-y divide-border border-t border-border">
                    {related.slice(1, 4).map((r) => (
                      <li key={r.id}>
                        <Link to={journeyStoryHref(r, lang)} className="block py-3 font-serif text-base leading-snug hover:text-secondary transition-colors">
                          <StoryMeta story={r} locale={isEl ? "el-GR" : "en-GB"} />{(isEl ? r.title_el || r.title : r.title) || r.what_happened}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <StoryBriefingSignup greek={isEl} />
            </article>

            {/* Sidebar */}
            <aside className="space-y-6 lg:sticky lg:top-24 self-start">
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="section-label mb-3">{isEl ? "Κοινοποίηση" : "Share"}</p>
                <div className="flex items-center gap-4 text-muted-foreground">
                  {user && (
                    <button onClick={toggleBookmark} className="hover:text-secondary transition-colors" title="Bookmark">
                      <Bookmark className={`h-5 w-5 ${bookmarked ? "fill-secondary text-secondary" : ""}`} />
                    </button>
                  )}
                  <a href={articleShareHref(socialShareUrl.toString(), 'facebook', article.id, headline)} target="_blank" rel="noopener noreferrer" className="hover:text-foreground" title="Share on Facebook"><Facebook className="h-5 w-5" /></a>
                  <a href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="hover:text-foreground" title="Share on X"><Twitter className="h-5 w-5" /></a>
                  <a href={articleShareHref(socialShareUrl.toString(), 'linkedin', article.id, headline)} target="_blank" rel="noopener noreferrer" className="hover:text-foreground" title="Share on LinkedIn"><Linkedin className="h-5 w-5" /></a>
                  <a href={articleShareHref(socialShareUrl.toString(), 'whatsapp', article.id, headline)} target="_blank" rel="noopener noreferrer" className="hover:text-foreground" title="Share on WhatsApp"><MessageCircle className="h-5 w-5" /></a>
                  <a href={`mailto:?subject=${shareText}&body=${shareUrl}`} className="hover:text-foreground" title="Share via Email"><Mail className="h-5 w-5" /></a>
                </div>
              </div>

              {article.tags && article.tags.length > 0 && (
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="section-label mb-3">Topics</p>
                  <div className="flex flex-wrap gap-2">
                    {publicTags(article.tags).map((tag) => (
                      <Link key={tag} to={`/search?q=${encodeURIComponent(tag)}`} rel="nofollow">
                        <Badge variant="outline" className="text-xs hover:border-secondary hover:text-secondary">{tag}</Badge>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {mostRead.length > 0 && (
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="section-label mb-3 flex items-center gap-1.5"><Flame className="h-3.5 w-3.5 text-destructive" />{isEl ? "Δημοφιλέστερα" : "Most read"}</p>
                  <ol className="space-y-3">
                    {mostRead.filter((m) => m.article_id !== article.id).slice(0, 5).map((m, i) => (
                      <li key={m.article_id} className="flex gap-3">
                        <span className="font-serif font-black text-xl text-muted-foreground leading-none">{i + 1}</span>
                        <Link to={articlePath(m.article_id, m.title)} className="text-sm font-serif leading-snug hover:text-secondary line-clamp-3">{m.title}</Link>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </aside>
          </div>

          {id && <RelatedFunding articleId={id} />}
          {id && <ArticleJobs articleId={id} lang={lang} />}

          {/* Related articles */}
          {related.length > 4 && (
            <div className="mt-12 pt-8 border-t border-border">
              <h3 className="section-label mb-6">{isEl ? "Σχετικά άρθρα" : "Related Intelligence"}</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {related.slice(4).map((r, i) => { const ri = i + 4; return (
                  <Link key={r.id} to={journeyStoryHref(r, lang)} className="group">
                    <div className="rounded-lg overflow-hidden border border-border bg-card hover:shadow-md transition-shadow h-full">
                      {(
                        <img src={listImage(related, ri)} alt="" className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-500" />
                      )}
                      <div className="p-3">
                        <Badge variant="outline" className="text-[9px] mb-2">{verticalLabel[r.vertical] || r.vertical}</Badge>
                        <h4 className="font-serif font-bold text-sm leading-snug line-clamp-3 group-hover:text-secondary transition-colors">
                          {(isEl ? r.title_el || r.title : r.title) || r.what_happened}
                        </h4>
                      </div>
                    </div>
                  </Link>
                ); })}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
