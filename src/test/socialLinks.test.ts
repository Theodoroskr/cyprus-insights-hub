import { describe, expect, it } from 'vitest';
import { taggedSocialUrl, articleShareHref } from '../lib/socialShare';
import { articleLink, greekArticleLink } from '../../supabase/functions/_shared/facebookPosting';
import { itemLink, type PostItem } from '../../supabase/functions/_shared/compliancePosts';
import { dataLink, type DataPost } from '../../supabase/functions/_shared/dataPosts';
import { regulatoryMessage, procurementMessage, type RegulatoryRow } from '../../supabase/functions/_shared/executiveBriefs';
import { sharedLink } from '../lib/certificate';

describe('consistent social source tags', () => {
  for (const source of ['facebook', 'linkedin', 'whatsapp'] as const) {
    it(`tags ${source} shares and replaces inherited source tags without losing language or anchors`, () => {
      const u = new URL(taggedSocialUrl('https://bhubnetwork.com/article/id?lang=el&utm_source=old&utm_source=other#details', source, 'article-share', 'id'));
      expect(u.searchParams.getAll('utm_source')).toEqual([source]);
      expect(u.searchParams.get('utm_medium')).toBe('social');
      expect(u.searchParams.get('utm_campaign')).toBe('article-share');
      expect(u.searchParams.get('utm_content')).toBe('id');
      expect(u.searchParams.get('lang')).toBe('el');
      expect(u.hash).toBe('#details');
    });
    it(`encodes the tagged destination in the ${source} share button`, () => {
      const href = new URL(articleShareHref('https://bhubnetwork.com/article/id?lang=el', source, 'id', 'A & B'));
      const value = href.searchParams.get(source === 'facebook' ? 'u' : source === 'linkedin' ? 'url' : 'text')!;
      expect(value).toContain(`utm_source=${source}&utm_medium=social&utm_campaign=article-share&utm_content=id`);
      expect(value).toContain('lang=el');
      if (source === 'whatsapp') expect(value).toContain('A & B\n');
    });
    it(`keeps certificate codes and tags ${source} certificate shares with a public programme identifier`, () => {
      const u = new URL(sharedLink({code:'BHA-ABCDEF12',programme_slug:'aml'}, source));
      expect(u.searchParams.get('code')).toBe('BHA-ABCDEF12');
      expect(u.searchParams.get('utm_content')).toBe('aml');
      expect(u.searchParams.get('utm_source')).toBe(source);
    });
  }
  it('tags automatic Facebook news while retaining the Greek language choice', () => {
    const u = new URL(greekArticleLink({id:'abc',title_el:'Τίτλος'} as Parameters<typeof greekArticleLink>[0]));
    expect(u.searchParams.get('lang')).toBe('el');
    expect(u.searchParams.get('utm_source')).toBe('facebook');
    expect(u.searchParams.get('utm_content')).toBe('abc');
  });
  it('tags automatic LinkedIn news without changing the untagged canonical/legacy helper', () => {
    expect(articleLink('abc')).toBe('https://bhubnetwork.com/article/abc');
    expect(new URL(articleLink('abc','linkedin')).searchParams.get('utm_source')).toBe('linkedin');
  });
  it('distinguishes compliance updates and daily data editions', () => {
    const item = new URL(itemLink({id:'r',slug:'circular'} as PostItem, 'facebook'));
    expect(item.searchParams.get('utm_campaign')).toBe('compliancehub');
    expect(item.searchParams.get('utm_content')).toBe('r');
    const data = new URL(dataLink({topic:'cyprus-economy',path:'/economy?lang=en'} as DataPost, 'linkedin', new Date('2026-12-09T08:00:00Z')));
    expect(data.searchParams.get('utm_content')).toBe('2026-12-09_cyprus-economy');
    expect(data.searchParams.get('lang')).toBe('en');
  });
  it('distinguishes dated LinkedIn regulatory and procurement editions', () => {
    const now = new Date('2026-12-09T06:30:00Z');
    const msg = regulatoryMessage([{id:'r',slug:'r',title_en:'Title',summary_en:'Summary',authority:'CySEC'} as RegulatoryRow],now);
    expect(msg).toContain('utm_campaign=executive_regulatory&utm_content=2026-12-09_r');
    expect(procurementMessage([],now)).toContain('lang=en&utm_source=linkedin&utm_medium=social&utm_campaign=executive_procurement&utm_content=2026-12-09');
  });
});