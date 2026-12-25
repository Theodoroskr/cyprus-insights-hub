import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { articleTopics, journeyActions, type JourneyStory } from "@/lib/articleJourney";
import { grHref } from "@/lib/edition";

export function ArticleNextSteps({ story, lang }: { story: JourneyStory; lang: "en" | "el" }) {
  const actions = journeyActions(articleTopics(story), lang);
  if (!actions.length) return null;
  return (
    <section aria-labelledby="article-next-steps" className="mb-8 rounded-xl border border-secondary/30 bg-secondary/5 p-5">
      <h2 id="article-next-steps" className="font-serif text-2xl font-bold mb-2">{lang === "el" ? "Το επόμενο βήμα σας" : "Your next step"}</h2>
      <p className="text-sm text-muted-foreground mb-4">{lang === "el" ? "Συνεχίστε με σχετική κάλυψη και χρήσιμες πηγές." : "Continue with relevant coverage and useful resources."}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map(a => <Link key={a.path} to={`${grHref(a.path)}?lang=${lang}`} className="group rounded-lg border border-border bg-card p-4 hover:border-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary">
          <span className="flex items-center justify-between gap-2 font-semibold text-secondary">{a.label}<ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" /></span>
          <span className="block mt-2 text-sm text-muted-foreground">{a.description}</span>
        </Link>)}
      </div>
    </section>
  );
}
