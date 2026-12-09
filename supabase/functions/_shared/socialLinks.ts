export type TaggedSocialSource = 'facebook' | 'linkedin' | 'whatsapp';

/** Tag outbound shared destinations, never canonical URLs or RSS identifiers. */
export function taggedSocialUrl(url: string, source: TaggedSocialSource, campaign: string, content: string): string {
  const u = new URL(url);
  u.searchParams.set('utm_source', source);
  u.searchParams.set('utm_medium', 'social');
  u.searchParams.set('utm_campaign', campaign);
  u.searchParams.set('utm_content', content);
  return u.toString();
}