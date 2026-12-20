import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { SearchResults } from "@/components/SearchResults";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { StoryExecutiveBadges } from "@/components/stories/StoryHooks";
import { EXECUTIVE_ROLES, executiveRole, executiveRoles, executivePath, executiveSeo, executiveCandidateFilter, executiveMarket } from "@/lib/executive";
import { articlePath } from "@/lib/articleUrl";
import NotFound from "./NotFound";
const SIZE = 12;
export default function ExecutivePage() {
  const { role: slug } = useParams(); const role = executiveRole(slug);
  const [params, setParams] = useSearchParams(); const [search, setSearch] = useState("");
  const market = params.get("market") ?? "all";
  const raw = params.get("after") ?? "0", after = /^\d+$/.test(raw) ? Number(raw) : -1;
  const invalid = (!!slug && !role) || !["all", "cy", "gr", "intl"].includes(market) || !Number.isSafeInteger(after) || after < 0 || after > 1000000;
  const stories = useQuery({ queryKey: ["executive-stories", slug ?? "all", market, after], enabled: !invalid, staleTime: 60000, queryFn: async () => {
    const rows: { id: string; title: string; summary: string | null; published_at: string | null; edition: string[]; tags: string[] | null; vertical: string | null }[] = [];
    let offset = after;
    while (true) {
      let q = supabase.from("cna_articles").select("id,title,summary,published_at,edition,tags,vertical").eq("status", "published").is("quality_flag", null).lte("published_at", new Date().toISOString()).or(executiveCandidateFilter(role)).order("published_at", { ascending: false }).order("id").range(offset, offset + 49);
      if (market === "gr") q = q.contains("edition", ["gr"]);
      const { data, error } = await q; if (error) throw error;
      if (!data?.length) return { rows, next: null as number | null };
      for (let i = 0; i < data.length; i++) {
        const a = data[i];
        if (!executiveRoles(a).some(r => !role || r.slug === role.slug) || (market !== "all" && executiveMarket(a) !== market)) continue;
        if (rows.length === SIZE) return { rows, next: offset + i };
        rows.push(a);
      }
      offset += data.length;
    }
  }});
  if (invalid) return <NotFound />;
  const changeMarket = (value: string) => setParams(p => { const n = new URLSearchParams(p); n.delete("after"); if (value === "all") n.delete("market"); else n.set("market", value); return n; });
  return <div className="min-h-screen bg-background"><TopNavigation onSearch={setSearch} /><SEOHead {...executiveSeo(role)} path={executivePath(slug)} />
    {(after > 0 || market !== "all") && <Helmet><meta name="robots" content="noindex, follow" /></Helmet>}
    <main id="main-content" className="container max-w-6xl mx-auto px-4 py-10">
      <header className="text-center border-b-4 border-foreground pb-6"><p className="text-xs uppercase tracking-[0.2em] mb-3">Cyprus Edition · Greece · International</p><h1 className="font-serif text-4xl md:text-6xl font-bold">Executive Desk</h1><p className="font-source-serif text-lg text-muted-foreground mt-4">The developments that matter to your role. One story, a sharper reading list.</p></header>
      <nav aria-label="Executive roles" className="flex flex-wrap justify-center gap-x-6 gap-y-3 border-b border-border py-5"><Link to="/executive" aria-current={!slug ? "page" : undefined} className={!slug ? "font-bold underline underline-offset-8" : "hover:underline"}>All Executives</Link>{EXECUTIVE_ROLES.map(r => <Link key={r.slug} to={executivePath(r.slug) + (market !== "all" ? `?market=${market}` : "")} aria-current={slug === r.slug ? "page" : undefined} className={slug === r.slug ? "font-bold underline underline-offset-8" : "hover:underline"}>{r.label}</Link>)}</nav>
      <div className="flex flex-wrap gap-3 items-center justify-between py-6"><div><h2 className="font-serif text-2xl font-bold">{role ? role.name : "For the leadership team"}</h2><p className="text-muted-foreground text-sm mt-1">{role?.description ?? "Finance, compliance, technology, marketing and strategy."}</p></div><nav aria-label="Executive markets" className="flex gap-2 flex-wrap">{[["all", "All markets"], ["cy", "Cyprus"], ["gr", "Greece"], ["intl", "International"]].map(([k, label]) => <Button key={k} size="sm" variant={market === k ? "default" : "outline"} aria-pressed={market === k} onClick={() => changeMarket(k)}>{label}</Button>)}</nav></div>
      <section aria-label="Executive stories">{stories.isLoading && <p role="status" className="py-12">Loading executive stories…</p>}{stories.isError && <div role="alert" className="py-8"><p>Stories could not load. Please try again.</p><Button variant="outline" onClick={() => stories.refetch()}>Try again</Button></div>}{stories.data && !stories.data.rows.length && <p className="py-10 font-source-serif">No published stories match this role and market yet. Choose another market or explore the resources below.</p>}
        <div className="grid md:grid-cols-3 gap-x-8">{stories.data?.rows.map((a, i) => <article key={a.id} className={`border-b border-border py-6 ${i === 0 ? "md:col-span-2" : ""}`}><div className="flex gap-2 flex-wrap mb-3"><StoryExecutiveBadges story={a} /></div><h3 className={`font-serif font-bold leading-tight ${i === 0 ? "text-3xl md:text-4xl" : "text-2xl"}`}><Link className="hover:underline underline-offset-4" to={articlePath(a.id, a.title)}>{a.title}</Link></h3><p className="font-source-serif text-muted-foreground mt-3 leading-relaxed line-clamp-4">{a.summary}</p><p className="text-xs mt-4 text-muted-foreground">{{ gr: "Greece", intl: "International", cy: "Cyprus" }[executiveMarket(a)]}{a.published_at && <> · <time dateTime={a.published_at}>{new Date(a.published_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</time></>}</p></article>)}</div>
      </section>
      <div className="flex gap-3 py-6">{after > 0 && <Button variant="outline" onClick={() => setParams(p => { const n = new URLSearchParams(p); n.delete("after"); return n; })}>Latest stories</Button>}{stories.data?.next != null && <Button variant="outline" onClick={() => setParams(p => { const n = new URLSearchParams(p); n.set("after", String(stories.data.next)); return n; })}>Older stories</Button>}</div>
      <section className="border-t-2 border-foreground pt-6"><h2 className="gazette-head">Executive resources</h2><div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">{(role ? [role] : EXECUTIVE_ROLES).map(r => <div key={r.slug}><h3 className="font-serif text-xl font-bold mb-2">{r.label}</h3>{r.links.map(([href, label]) => <Link key={href} className="block text-sm underline underline-offset-4 py-1" to={href}>{label} →</Link>)}</div>)}</div></section><p className="text-xs text-muted-foreground mt-8">Roles are matched from headline and summary text, not personal advice. Stories retain their original publication dates and source links.</p>
    </main><Footer />{search && <SearchResults query={search} onClose={() => setSearch("")} />}</div>;
}
