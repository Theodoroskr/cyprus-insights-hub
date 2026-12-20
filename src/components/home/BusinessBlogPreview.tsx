import { useUiText } from "@/lib/siteLang";
import { Link } from "react-router-dom";
import { BLOG_TOPICS } from "../../../supabase/functions/_shared/blogRules";
export function BusinessBlogPreview() {
  const t = useUiText();
  return <section aria-labelledby="business-blog-title" className="container mx-auto px-4 py-8">
    <div className="flex flex-wrap gap-3 justify-between items-baseline border-t-2 border-foreground pt-4 mb-5"><h2 id="business-blog-title" className="font-serif text-2xl font-bold">{t("Cyprus Business Blog")}</h2><Link to="/blog" className="text-xs uppercase tracking-widest underline">{t("Explore the business blog →")}</Link></div>
    <p className="font-source-serif text-muted-foreground mb-5">{t("Practical guides to the rules, markets and decisions shaping business in Cyprus.")}</p>
    <nav aria-label={t("Business blog topics")} className="grid md:grid-cols-3 gap-6">{BLOG_TOPICS.map(topic=><Link key={topic.slug} to={`/blog?topic=${topic.slug}`} className="group border-b border-border pb-4"><h3 className="font-serif text-xl font-bold group-hover:underline mb-2">{t(topic.label)}</h3><p className="font-source-serif text-sm text-muted-foreground">{t(topic.description)}</p></Link>)}</nav>
  </section>;
}
