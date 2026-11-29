import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap } from "lucide-react";
import { pickCallouts, type StoryText } from "@/lib/storyCallouts";
import { trackCta } from "@/lib/mastercard";
import type { ToolId } from "@/components/sme/BusinessTools";
import runwayImg from "@/assets/academy/tool-runway.jpg";
import lateImg from "@/assets/academy/tool-late-payment.jpg";
import fundingImg from "@/assets/academy/tool-funding.jpg";

const UTM = "utm_source=story&utm_medium=callout";
const TOOL_COPY: Record<ToolId, { img: string; en: [string, string]; el: [string, string] }> = {
  "cash-flow-runway": { img: runwayImg, en: ["How long will your cash last?", "Free Cash Flow Runway tool — answer in 2 minutes."], el: ["Πόσο θα κρατήσουν τα μετρητά σας;", "Δωρεάν εργαλείο ταμειακών ροών — απάντηση σε 2 λεπτά."] },
  "late-payment-impact": { img: lateImg, en: ["What do late payers cost you?", "Free Late Payment Impact tool — answer in 2 minutes."], el: ["Πόσο σας κοστίζουν οι καθυστερημένες πληρωμές;", "Δωρεάν εργαλείο — απάντηση σε 2 λεπτά."] },
  "funding-readiness": { img: fundingImg, en: ["Are you ready to apply for funding?", "Check your funding readiness in 2 minutes — free tool."], el: ["Είστε έτοιμοι για χρηματοδότηση;", "Ελέγξτε την ετοιμότητά σας σε 2 λεπτά — δωρεάν εργαλείο."] },
};

export function StoryCallouts({ story, greek }: { story: StoryText; greek?: boolean }) {
  const { tool, programme } = pickCallouts(story);
  if (!tool && !programme) return null;
  const t = tool ? TOOL_COPY[tool] : null;
  const lang = greek ? "el" : "en";
  return (
    <aside aria-label={greek ? "Δωρεάν εργαλεία και μαθήματα" : "Free tools and courses"} className="mb-10 grid gap-4 sm:grid-cols-2">
      {t && tool && (
        <Link to={`/sme/tools?${UTM}&utm_campaign=${tool}#${tool}`} onClick={() => trackCta("outbound", `story-callout-tool-${tool}`)}
          className="group flex gap-4 rounded-xl border border-border bg-card p-4 hover:border-secondary transition-colors">
          <img src={t.img} alt="" loading="lazy" className="h-20 w-20 rounded-md object-cover shrink-0" />
          <span className="min-w-0">
            <span className="section-label block mb-1">{greek ? "Δωρεάν εργαλείο" : "Free business tool"}</span>
            <span className="block font-serif font-bold leading-snug group-hover:text-secondary">{t[lang][0]}</span>
            <span className="block text-sm text-muted-foreground mt-1">{t[lang][1]}</span>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-secondary mt-2">{greek ? "Δοκιμάστε το" : "Try it free"} <ArrowRight className="h-4 w-4" /></span>
          </span>
        </Link>
      )}
      {programme && (
        <Link to={`/financial-literacy/academy/${programme.slug}?${UTM}&utm_campaign=${programme.slug}`} onClick={() => trackCta("outbound", `story-callout-academy-${programme.slug}`)}
          className="group flex gap-4 rounded-xl border border-border bg-card p-4 hover:border-secondary transition-colors">
          <span className="h-20 w-20 rounded-md bg-primary text-primary-foreground grid place-items-center shrink-0"><GraduationCap className="h-9 w-9" /></span>
          <span className="min-w-0">
            <span className="section-label block mb-1">{greek ? "Δωρεάν μάθημα" : "Free Academy course"}</span>
            <span className="block font-serif font-bold leading-snug group-hover:text-secondary">{greek ? programme.title_el : programme.title_en}</span>
            <span className="block text-sm text-muted-foreground mt-1">{programme.lessons} {greek ? "μαθήματα" : "lessons"} · ~{programme.minutes} min</span>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-secondary mt-2">{greek ? "Ξεκινήστε" : "Start learning"} <ArrowRight className="h-4 w-4" /></span>
          </span>
        </Link>
      )}
    </aside>
  );
}
