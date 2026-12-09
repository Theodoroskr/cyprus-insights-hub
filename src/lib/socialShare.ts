import { taggedSocialUrl, type TaggedSocialSource } from '../../supabase/functions/_shared/socialLinks';
export { taggedSocialUrl };

export function articleShareHref(url: string, source: TaggedSocialSource, articleId: string, title: string): string {
  const tagged = taggedSocialUrl(url, source, 'article-share', articleId);
  if (source === 'facebook') return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(tagged)}`;
  if (source === 'linkedin') return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(tagged)}`;
  return `https://wa.me/?text=${encodeURIComponent(`${title}\n${tagged}`)}`;
}