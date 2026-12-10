import { keyMetric, storyRoles, storyTopics, type StoryInput } from "@/lib/storyHooks";
import { FollowTopicButton } from "./FollowTopicButton";

export function StoryHookBadges({ story, dark = false }: { story: StoryInput; dark?: boolean }) {
  const metric = keyMetric(story);
  const roles = storyRoles(story);
  if (!metric && !roles.length) return null;
  return (
    <>
      {metric && <span className="inline-flex items-center rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-secondary-foreground">{metric}</span>}
      {roles.map((r) => (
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
