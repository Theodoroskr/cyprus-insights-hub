import { describe, expect, it } from 'vitest';
import { renderFeed } from '../../supabase/functions/rss-feed/feed';
import { buildRssFeed, newsToItem, selectItems } from '@/lib/rss';
const now = new Date('2026-12-09T12:00:00Z');
const row = (id: string, edition = ['cy'], title = 'Cyprus business update') => ({ id, title, summary: 'A & B <report>', what_happened: null, image_url: '/photo.webp', vertical: 'general', published_at: '2026-12-09T03:00:00Z', title_el: 'Νέα στην Κύπρο', summary_el: 'Ελληνική περίληψη', gr_section: null, tags: [], edition });
const url = 'https://example.org/feed?feed=all';
describe('live RSS', () => {
  it('keeps the static feed canonical GUIDs and image metadata', () => {
    const r = row('one');
    const live = renderFeed('all', [r], [], url, now);
    const staticXml = buildRssFeed({ title: 't', description: 'd', selfPath: '/rss.xml' }, selectItems([newsToItem(r)]));
    const item = (xml: string) => xml.match(/<item>[\s\S]*?<\/item>/)?.[0];
    expect(item(live)).toEqual(item(staticXml));
    expect(live).toContain('href="https://example.org/feed?feed=all"');
  });
  it('never includes drafts, future releases, private profiles or the Greece-only pool in the all feed', () => {
    const xml = renderFeed('all', [row('public'), { ...row('draft'), status: 'draft' }, { ...row('future'), published_at: '2026-12-10T00:00:00Z' }, row('greeceonly', ['gr'])], [{ slug: 'private-person', title: 'Private person', excerpt: 'x', cover_image: null, article_type: 'whoiswho', published_at: '2026-12-08' }, { slug: 'draft-story', title: 'Draft story', excerpt: 'x', cover_image: null, article_type: 'news', published_at: '2026-12-08', is_published: false }], url, now);
    expect(xml).toContain('/article/public/');
    for (const forbidden of ['draft', 'future', 'greeceonly', 'private-person', 'draft-story']) expect(xml).not.toContain(forbidden);
  });
  it('preserves Cyprus 60/25/15 edition shares for a full pool', () => {
    const rows = Array.from({ length: 50 }, (_, i) => [row(`cy${i}`), row(`intl${i}`, ['cy'], 'France investment update'), row(`gr${i}`, ['gr'], 'Greece banking update')]).flat();
    const xml = renderFeed('cyprus', rows, [], url, now);
    expect((xml.match(/<guid[^>]*>[^<]*\/cy\d+/g) ?? []).length).toBe(30);
    expect((xml.match(/<guid[^>]*>[^<]*\/intl\d+/g) ?? []).length).toBe(13);
    expect((xml.match(/<guid[^>]*>[^<]*\/gr\d+/g) ?? []).length).toBe(7);
  });
  it('uses Greek text and filters untranslated Greek-feed items', () => {
    const xml = renderFeed('greece', [row('gr', ['gr']), { ...row('untranslated', ['gr']), title_el: null }], [], url, now);
    expect(xml).toContain('<language>el</language>');
    expect(xml).toContain('<title>Νέα στην Κύπρο</title>');
    expect(xml).not.toContain('untranslated');
  });
  it('filters topic feeds and caps results at fifty', () => {
    const rows = Array.from({ length: 60 }, (_, i) => row(`row${i}`));
    const xml = renderFeed('business', [...rows, { ...row('other'), vertical: 'fintech' }], [], url, now);
    expect((xml.match(/<item>/g) ?? []).length).toBe(50);
    expect(xml).not.toContain('/article/other/');
  });
});
