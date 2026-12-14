import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { supabase } from "@/integrations/supabase/client";
import { articlePath } from "@/lib/articleUrl";
import { broadsheetArt } from "@/lib/broadsheetArt";

/** Prototype: one story laid out as an inside page of the broadsheet. */
export default function BroadsheetStoryPage() {
  const { id } = useParams();
  const { data: a, isLoading, error } = useQuery({
    queryKey: ["broadsheet-story", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from("cna_articles")
        .select("id, title, summary, image_url, vertical, published_at, what_happened, why_it_matters, what_to_do, body_markdown, source_url")
        .eq("id", id!).eq("status", "published").maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const date = a?.published_at ? new Date(a.published_at).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Nicosia" }) : "";
  const body = a?.body_markdown || a?.what_happened || "";

  return (
    <div className="min-h-screen bg-[hsl(var(--newsprint))] text-[hsl(var(--ink))] pb-24">
      <div className="max-w-5xl mx-auto px-4 pt-6">
        <header className="flex items-end justify-between border-b-4 border-double border-[hsl(var(--ink))] pb-2">
          <Link to="/broadsheet" className="font-serif text-3xl font-black">BHub Network</Link>
          <span className="font-sans text-[11px] uppercase tracking-widest">Inside pages · {date}</span>
        </header>
        <div className="broadsheet-stage mt-8"><div className="broadsheet-sheet broadsheet-settle">
          {isLoading ? <p className="font-serif italic py-20 text-center">Setting the type…</p>
          : error || !a ? <p className="font-serif italic py-20 text-center">This story isn't available. <Link to="/broadsheet" className="underline">Back to the front page</Link></p>
          : (
            <article>
              <h1 className="font-serif text-4xl md:text-6xl font-black leading-[1.05] text-center max-w-4xl mx-auto">{a.title}</h1>
              {a.summary && <p className="font-source-serif italic text-xl text-center max-w-3xl mx-auto mt-4 text-[hsl(var(--ink)/0.8)]">{a.summary}</p>}
              <div className="border-y border-[hsl(var(--ink))] my-6 py-1 text-center font-sans text-[11px] uppercase tracking-widest">BHub Network Newsroom · {date}</div>
              {(
                <figure className="mb-6">
                  <img src={a.image_url || broadsheetArt(a.vertical)} alt={a.image_url ? `Photograph for the story: ${a.title}` : ""} className="w-full max-h-[480px] object-cover" />
                  <figcaption className="font-sans text-[11px] italic mt-1 text-[hsl(var(--ink)/0.7)]">{a.image_url ? "Photograph via the original publisher." : "Illustration"}</figcaption>
                </figure>
              )}
              {a.why_it_matters && (
                <blockquote className="float-none md:float-right md:w-72 md:ml-6 mb-4 border-y-4 border-[hsl(var(--ink))] py-3 font-serif text-xl italic leading-snug">
                  <span className="block font-sans not-italic text-[10px] font-bold uppercase tracking-widest mb-1">Why it matters</span>
                  {a.why_it_matters}
                </blockquote>
              )}
              <div className={`${/^\s*\|.*\|\s*$/m.test(body) ? "" : "broadsheet-columns "}font-source-serif text-[17px] leading-relaxed`}>
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ img: () => null, table: ({ node, ...p }) => <div className="broadsheet-table overflow-x-auto [column-span:all] my-6"><table {...p} /></div> }}>{body.replace(/\[\s*!\[[^\]]*\]\([^)]*\)\s*\]\([^)]*\)/g, "").replace(/!\[[^\]]*\]\([^)]*\)/g, "")}</ReactMarkdown>
                {a.what_to_do && (<><h3 className="font-sans text-xs font-bold uppercase tracking-widest mt-4">What to do</h3><p>{a.what_to_do}</p></>)}
              </div>
              <div className="clear-both border-t border-[hsl(var(--ink))] mt-8 pt-3 flex justify-between font-sans text-xs uppercase tracking-widest">
                <Link to="/broadsheet">◂ Back to the front page</Link>
                <Link to={articlePath(a.id, a.title)}>Read in the standard view ▸</Link>
              </div>
            </article>
          )}
        </div></div>
      </div>
    </div>
  );
}
