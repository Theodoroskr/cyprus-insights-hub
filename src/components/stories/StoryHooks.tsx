import { keyMetric, storyRoles, storyTopics, type StoryInput } from "@/lib/storyHooks";
import { FollowTopicButton } from "./FollowTopicButton";
import { Link } from "react-router-dom";
import { executiveRoles, executivePath } from "@/lib/executive";
export function StoryExecutiveBadges({ story, dark = false }: { story: StoryInput; dark?: boolean }) {
  return <>{executiveRoles(story).slice(0, 2).map(r => <Link key={r.slug} to={executivePath(r.slug)} onClick={e => e.stopPropagation()} className={`inline-flex items-center border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide hover:underline ${dark ? "border-white/40 text-white" : "border-primary/30 text-primary"}`} aria-label={`${r.label} news`}>{r.label}</Link>)}</>;
}

export function StoryHookBadges({ story, dark = false }: { story: StoryInput; dark?: boolean }) {
  const metric = keyMetric(story);
  const roles = storyRoles(story);
  if (!metric && !roles.length && !executiveRoles(story).length) return null;
  return (
    <>
      {metric && <span className="inline-flex items-center rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-secondary-foreground">{metric}</span>}
      {/* Legacy non-executive categories remain useful. */}
      <StoryExecutiveBadges story={story} dark={dark} />
      {roles.filter(r => !["For CFOs", "Compliance", "Founders"].includes(r)).map((r) => (
        <span key={r} className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${dark ? "border-white/40 text-white" : "border-primary/30 text-primary"}`}>{r}</span>
      ))}
    </>
  );
}

export function StoryFollowRow({ story }: { story: StoryInput }) {
  const topics = storyTopics(story);
  if (!topics.length) return null;
  return <div className="flex flex-wrap gap-1.5">{topics.map((t) => <FollowTopicButton key={t.key} topicKey={t.key} label={t.label} />)}</div>;
}
