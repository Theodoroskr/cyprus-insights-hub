// Story pages opened directly (a Facebook or Google link): index.html asks for the story while
// the app is still downloading, so text and picture do not wait for the app, then the page code,
// then the story, one after another.
import { storyImage } from "./fallbackImage";

type Row = Record<string, any>;
interface EarlyStory { id: string; row: Promise<Row | null> }
declare global { interface Window { __earlyStory?: EarlyStory } }

const STORY_PATH = /^\/article\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:\/|$)/i;

export function storyIdFromPath(pathname: string): string | null {
  return STORY_PATH.exec(pathname)?.[1].toLowerCase() ?? null;
}

/** The story index.html already asked for, only for that story; null means "ask as usual". */
export function earlyStory(id: string | undefined): Promise<Row | null> | null {
  const early = typeof window === "undefined" ? undefined : window.__earlyStory;
  if (!early || !id || early.id !== id.toLowerCase()) return null;
  return early.row;
}

/** Call once the page has shown the early story, so a later visit to it in the same session reads fresh data. */
export function clearEarlyStory(): void {
  if (typeof window !== "undefined") delete window.__earlyStory;
}

/** On a story address: fetch the story page's code and its main picture before React gets there. */
export function warmStoryPage(pathname: string): void {
  if (!storyIdFromPath(pathname)) return;
  void import("../pages/ArticlePage").catch(() => {});
  window.__earlyStory?.row.then((row) => {
    if (!row) return;
    const src = storyImage(row.image_url, row.vertical, row.id, row.body_markdown, row.title, row.summary);
    if (src.startsWith("data:")) return;
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = src;
    link.setAttribute("fetchpriority", "high");
    document.head.appendChild(link);
  });
}
