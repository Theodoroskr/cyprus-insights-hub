import { Link } from "react-router-dom";
import { StoryMeta } from "@/components/StoryMeta";
import { articlePath } from "@/lib/articleUrl";
import type { SectionStory } from "@/lib/sectionStories";

/** Real headlines under a homepage section, each opening its newspaper story page. */
export function SectionHeadlines({ stories }: { stories?: SectionStory[] }) {
  if (!stories?.length) return null;
  return (
    <ul className="mt-3 border-t border-[hsl(var(--ink)/0.3)]">
      {stories.map((s) => (
        <li key={s.id} className="border-b border-dotted border-[hsl(var(--ink)/0.4)]">
          <Link to={articlePath(s.id, s.title_en ?? s.title) + (s._lang === "el" ? "?lang=el" : "")} className="block py-2 font-serif text-sm font-semibold leading-snug hover:underline"><StoryMeta story={s} />{s.title}</Link>
        </li>
      ))}
    </ul>
  );
}
