import { uiText, useSiteLang } from "@/lib/siteLang";
import { storyKicker, storyMinutes } from "@/lib/storyHooks";

const fmtTime = (d?: string | null, locale = "en-GB") =>
  d ? new Date(d).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Nicosia" }) : "";

/** Newspaper preview line: topic left, time · N min read right. A span, so it can sit inside a story link. */
export function StoryMeta({ story, locale: explicitLocale, time = true, className = "" }: { story: any; locale?: string; time?: boolean; className?: string }) {
  const lang = useSiteLang();
  const locale = explicitLocale ?? (lang === "el" ? "el-GR" : "en-GB");
  const kicker = storyKicker(story);
  const mins = storyMinutes(story);
  const t = time ? fmtTime(story.published_at, locale) : "";
  if (!kicker && !mins && !t) return null;
  const el = locale.startsWith("el");
  return (
    <span data-testid="story-meta" className={`flex justify-between gap-2 font-sans text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1 ${className}`}>
      <span className="truncate">{uiText(kicker, lang)}</span>
      <span className="shrink-0">{[t, mins ? `${mins} ${el ? "λεπτά ανάγνωσης" : "min read"}` : ""].filter(Boolean).join(" · ")}</span>
    </span>
  );
}
