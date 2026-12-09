import { RSS_HUBS, RSS_ITEM_LIMIT, EDITION_MIX, buildRssFeed, newsToItem, storyToItem, selectItems, inEditionFeed, mixFeed, greeceRss, greeceRssItem } from '../_shared/rss-runtime.js';

export const FEEDS = ['all', 'cyprus', 'greece', 'international', ...RSS_HUBS.map((h) => h.key)] as const;
export const CACHE_SECONDS = 600;
export const SITE = 'https://bhubnetwork.com';
export const NEWS_COLUMNS = 'id,title,summary,what_happened,image_url,vertical,published_at,title_el,summary_el,gr_section,tags,edition';
export const STORY_COLUMNS = 'slug,title,excerpt,cover_image,article_type,published_at';
type Row = { id: string; title: string | null; summary: string | null; what_happened: string | null; image_url: string | null; vertical: string | null; published_at: string | null; title_el: string | null; summary_el: string | null; gr_section: string | null; tags: string[] | null; edition: string[] | null; status?: string };
type Story = { slug: string | null; title: string | null; excerpt: string | null; cover_image: string | null; article_type: string | null; published_at: string | null; is_published?: boolean };

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
export function renderFeed(feed: string, rows: Row[], stories: Story[], selfUrl: string, now = new Date()): string {
  // Defence in depth; the database query also enforces publication and release time.
  const released = (r: { published_at: string | null }) => !!r.published_at && Date.parse(r.published_at) <= now.getTime();
  const publicRows = rows.filter((r) => released(r) && (r.status === undefined || r.status === 'published'));
  const cy = publicRows.filter((r) => r.edition?.includes('cy'));
  const gr = publicRows.filter((r) => r.edition?.includes('gr'));
  const own = cy.filter((r) => inEditionFeed(r, 'cyprus'));
  const intl = cy.filter((r) => inEditionFeed(r, 'international'));
  const english = (pool: Row[]) => pool.map(newsToItem);
  const greek = (pool: Row[]) => pool.filter((r) => r.title_el?.trim()).map(greeceRssItem);
  let xml: string;
  if (feed === 'greece') {
    const items = mixFeed(greek(gr), [{ items: greek(intl), share: EDITION_MIX.greece.international }, { items: greek(own), share: EDITION_MIX.greece.cyprus }]);
    xml = greeceRss([], false, now, items);
  } else {
    const hub = RSS_HUBS.find((h) => h.key === feed);
    const items = feed === 'cyprus'
      ? mixFeed(english(own), [{ items: english(intl), share: EDITION_MIX.cyprus.international }, { items: english(gr), share: EDITION_MIX.cyprus.greece }])
      : feed === 'international'
      ? mixFeed(english(intl), [{ items: english(gr), share: EDITION_MIX.international.greece }, { items: english(own), share: EDITION_MIX.international.cyprus }])
      : hub
      ? selectItems(english(cy.filter((r) => r.vertical === hub.vertical)))
      : selectItems([...english(cy), ...stories.filter((r) => released(r) && r.is_published !== false && r.article_type !== 'whoiswho').map(storyToItem)], RSS_ITEM_LIMIT);
    const label = hub?.label ?? (feed === 'all' ? 'Cyprus Edition' : feed === 'cyprus' ? 'Cyprus' : 'International');
    xml = buildRssFeed({ title: `BusinessHub.cy — ${label}`, description: `Latest ${label} business intelligence from BHub Network.`, selfPath: feed === 'all' ? '/rss.xml' : `/rss/${feed}.xml`, pagePath: hub ? hub.key === 'business' ? '/news' : `/${hub.key}` : feed === 'international' ? '/intl' : '/' }, items, SITE, now);
  }
  return xml.replace(/<atom:link[^>]+\/>/, `<atom:link href="${escape(selfUrl)}" rel="self" type="application/rss+xml" />`);
}
