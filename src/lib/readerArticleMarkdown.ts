import { BLOG_TAG } from "../../supabase/functions/_shared/blogRules";
import { cleanArticleMarkdown, stripHtmlArtifacts } from "./cleanArticleMarkdown";
/** Authored blog source lists are part of the story, not scraped navigation. */
export function readerArticleMarkdown(raw: string | null | undefined, tags: string[] | null | undefined): string {
  return tags?.includes(BLOG_TAG) ? stripHtmlArtifacts(raw ?? "").trim() : cleanArticleMarkdown(raw);
}
