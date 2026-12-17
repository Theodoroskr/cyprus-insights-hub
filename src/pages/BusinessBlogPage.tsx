import { useState } from "react";
import { SearchResults } from "@/components/SearchResults";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { BLOG_TAG, BLOG_TOPICS, BLOG_SEO, blogTopic } from "../../supabase/functions/_shared/blogRules";
import { articlePath } from "@/lib/articleUrl";
import NotFound from "./NotFound";

const SIZE = 12;
export default function BusinessBlogPage() {
  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const selected = params.get("topic"), topic = blogTopic(selected);
  const raw = params.get("page") ?? "1", page = /^\d+$/.test(raw) ? Number(raw) : 0;
  const invalid = (selected !== null && !topic) || !Number.isSafeInteger(page) || page < 1 || page > 10000;
  const articles = useQuery({ queryKey: ["business-blog", selected, page], enabled: !invalid, queryFn: async () => {
    const rows: { id: string; title: string; summary: string | null; published_at: string | null; tags: string[] | null }[] = [];
    let total = 0, offset = (page-1)*SIZE;
    while (rows.length < SIZE) {
      let q = supabase.from("cna_articles").select("id,title,summary,published_at,tags", { count: "exact" }).eq("status", "published").contains("edition", ["cy"]).contains("tags", [BLOG_TAG]).lte("published_at", new Date().toISOString()).is("quality_flag", null).order("published_at", { ascending: false }).order("id").range(offset, offset+SIZE-rows.length-1);
      if (topic) q = q.contains("tags", [topic.tag]);
      const { data, error, count } = await q; if (error) throw error;
      total = count ?? 0; if (!data?.length) break;
      rows.push(...data); offset += data.length; if (offset >= total) break;
    }
    return { rows, total };
  }});
  if (invalid) return <NotFound />;
  const go = (n: number) => setParams(p => { const next=new URLSearchParams(p); if(n===1) next.delete("page"); else next.set("page", String(n)); return next; });
  return <div className="min-h-screen bg-background"><TopNavigation onSearch={setSearch} /><SEOHead {...BLOG_SEO} path="/blog" />
    {(selected || page>1) && <Helmet><meta name="robots" content="noindex, follow" /></Helmet>}
    <main id="main-content" className="container mx-auto px-4 py-10 max-w-6xl">
      <p className="text-xs uppercase tracking-[0.2em] mb-3">Cyprus Edition · Business guides & analysis</p>
      <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">Cyprus Business Blog</h1>
      <p className="font-source-serif text-lg text-muted-foreground max-w-3xl">Practical reading for people doing business in Cyprus: local regulations, market trends and startup guides. Every article is reviewed before publication.</p>
      <nav aria-label="Blog topics" className="flex flex-wrap gap-3 border-y border-border py-4 my-8">
        <Link aria-current={!selected ? "page" : undefined} className={!selected ? "font-bold underline" : "hover:underline"} to="/blog">All articles</Link>
        {BLOG_TOPICS.map(t => <Link key={t.slug} aria-current={selected===t.slug ? "page" : undefined} className={selected===t.slug ? "font-bold underline" : "hover:underline"} to={`/blog?topic=${t.slug}`}>{t.label}</Link>)}
      </nav>
      <h2 className="gazette-head">{topic?.label ?? "Latest articles"}</h2>
      {articles.isLoading && <p role="status">Loading articles…</p>}
      {articles.isError && <div role="alert"><p>Articles could not load. Please try again.</p><Button variant="outline" onClick={()=>articles.refetch()}>Try again</Button></div>}
      {articles.data && !articles.data.rows.length && <p className="font-source-serif py-6">{page>1 ? "No articles on this page." : "Our first guides are being prepared for editorial review. Explore the resources below while they are being checked."}</p>}
      <div className="grid md:grid-cols-3 gap-6">{articles.data?.rows.map(a=><article key={a.id} className="border-b border-border py-5">
        <p className="text-xs uppercase tracking-widest mb-2">{BLOG_TOPICS.find(t=>a.tags?.includes(t.tag))?.label ?? "Business guide"}</p>
        <h3 className="font-serif text-2xl font-bold mb-3"><Link className="hover:underline" to={articlePath(a.id,a.title)}>{a.title}</Link></h3>
        <p className="font-source-serif text-muted-foreground">{a.summary}</p>
        {a.published_at && <time className="text-xs block mt-4" dateTime={a.published_at}>{new Date(a.published_at).toLocaleDateString("en-GB", { day:"numeric",month:"long",year:"numeric" })}</time>}
      </article>)}</div>
      <nav aria-label="Article pages" className="flex gap-3 my-6"><Button variant="outline" disabled={page===1} onClick={()=>go(page-1)}>Previous</Button><span className="self-center">Page {page}</span><Button variant="outline" disabled={!articles.data || page*SIZE>=articles.data.total} onClick={()=>go(page+1)}>Next</Button></nav>
      <section className="border-t border-border pt-6 mt-8"><h2 className="gazette-head">Start here</h2><div className="grid md:grid-cols-3 gap-6">{BLOG_TOPICS.map(t=><div key={t.slug}><h3 className="font-serif font-bold text-xl mb-2">{t.label}</h3><p className="font-source-serif text-muted-foreground mb-3">{t.description}</p><Link className="underline text-sm" to={t.href}>{t.resource} →</Link></div>)}</div></section>
      <p className="text-xs text-muted-foreground mt-8">Guides are general information, not legal, tax or investment advice. Check the linked official sources and seek advice for your circumstances.</p>
    </main><Footer />{search && <SearchResults query={search} onClose={()=>setSearch("")} />}</div>;
}
