import { BLOG_TAG } from "../../supabase/functions/_shared/blogRules";
import { PRESS_RELEASE_TAG } from "./manualStory";
import { cleanArticleMarkdown, stripHtmlArtifacts } from "./cleanArticleMarkdown";
/** Authored source lists and release disclosures are content, not scraped navigation. */
export function readerArticleMarkdown(raw: string | null | undefined, tags: string[] | null | undefined): string {
  return tags?.some((tag) => tag === BLOG_TAG || tag === PRESS_RELEASE_TAG)
    ? stripHtmlArtifacts(raw ?? "").trim()
    : cleanArticleMarkdown(raw);
}
