import { NoIndex } from "@/components/NoIndex";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState, useEffect } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import { sponsoredPath } from "@/lib/articleUrl";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { TopNavigation } from "@/components/TopNavigation";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";

export default function SponsoredArticlePage() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase
      .from("sponsored_content")
      .select("*")
      .eq("id", id)
      .eq("active", true)
      .single()
      .then(({ data }) => {
        setItem(data);
        setLoading(false);
      });
  }, [id]);

  // The id alone (or an out-of-date headline) still opens the page, then shows its full address.
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (!item || item.id !== id) return;
    const want = sponsoredPath(item.id, item.title);
    if (location.pathname !== want) navigate(want + location.search + location.hash, { replace: true });
  }, [item, id, location.pathname, location.search, location.hash, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <TopNavigation onSearch={() => {}} />
        <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Loading…</div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-background">
        <NoIndex />
        <TopNavigation onSearch={() => {}} />
        <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Article not found</div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={`${item.title} — Sponsored | Cyprus Intelligence`} description={item.summary || item.title} path={sponsoredPath(item.id, item.title)} />
      <TopNavigation onSearch={() => {}} />

      {/* Hero */}
      {item.image_url && (
        <div className="relative h-72 md:h-96 overflow-hidden">
          <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/30 to-transparent" />
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-secondary mb-6">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>

          <div className="flex items-center gap-2 mb-4">
            <Badge variant="outline" className="text-[9px] uppercase tracking-widest text-muted-foreground/60 border-border">
              Sponsored Content
            </Badge>
            <Badge variant="secondary" className="text-xs">{item.category}</Badge>
          </div>

          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground leading-tight mb-4">
            {item.title}
          </h1>

          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
            <span className="text-[10px] uppercase tracking-widest">Presented by</span>
            <span className="font-semibold text-foreground">{item.sponsor_name}</span>
          </div>

          {/* Content */}
          <Tabs defaultValue="summary" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="full">Full Article</TabsTrigger>
            </TabsList>
            <TabsContent value="summary">
              {item.summary ? (
                <p className="text-lg text-muted-foreground leading-relaxed">{item.summary}</p>
              ) : (
                <p className="text-muted-foreground italic">No summary available.</p>
              )}
            </TabsContent>
            <TabsContent value="full">
              <div className="prose prose-lg max-w-none text-foreground">
                {item.content ? (
                  <div className="prose max-w-none leading-relaxed prose-headings:font-serif prose-headings:text-foreground prose-strong:text-foreground"><ReactMarkdown remarkPlugins={[remarkGfm]}>{item.content || ""}</ReactMarkdown></div>
                ) : (
                  <p className="text-muted-foreground italic">{item.summary || "Visit the sponsor for the full story."}</p>
                )}
              </div>
            </TabsContent>
          </Tabs>

          {/* Sponsor footer */}
          <div className="mt-12 pt-6 border-t border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground/50">Sponsored by</span>
                <span className="text-sm font-semibold text-foreground">{item.sponsor_name}</span>
              </div>
              {item.href && item.href !== "#" && (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-secondary hover:underline flex items-center gap-1"
                >
                  Visit sponsor <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
