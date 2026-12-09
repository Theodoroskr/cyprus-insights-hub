import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.25.76';
import { CACHE_SECONDS, FEEDS, NEWS_COLUMNS, STORY_COLUMNS, renderFeed } from './feed.ts';

const PUBLIC_FUNCTION_ORIGIN = 'https://c--802e762f-6b31-4bca-af43-6bc4e7e7aa11-prod.lovable.cloud';
const Params = z.object({ feed: z.string().default('all').refine((v) => FEEDS.includes(v as never), 'Unknown feed') }).strict();
const headers = { ...corsHeaders, 'Content-Type': 'application/rss+xml; charset=utf-8', 'X-Content-Type-Options': 'nosniff' };
const errorResponse = (status: number, error: string) => new Response(JSON.stringify({ error }), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'GET' && req.method !== 'HEAD') return errorResponse(405, 'Use GET or HEAD');
  const url = new URL(req.url);
  const parsed = Params.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success || [...url.searchParams.keys()].length !== new Set(url.searchParams.keys()).size) return errorResponse(400, 'Choose one supported feed: ' + FEEDS.join(', '));
  try {
    // Public read-only endpoint: use anonymous credentials and RLS, NEVER service-role credentials or the caller's session.
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
    const now = new Date();
    const newsQuery = () => db.from('cna_articles').select(NEWS_COLUMNS).eq('status', 'published').lte('published_at', now.toISOString()).order('published_at', { ascending: false }).limit(400);
    const [cy, gr, stories] = await Promise.all([
      newsQuery().contains('edition', ['cy']),
      newsQuery().contains('edition', ['gr']),
      parsed.data.feed === 'all' ? db.from('directory_articles').select(STORY_COLUMNS).eq('is_published', true).neq('article_type', 'whoiswho').lte('published_at', now.toISOString()).order('published_at', { ascending: false }).limit(50) : Promise.resolve({ data: [], error: null }),
    ]);
    if (cy.error || gr.error || stories.error) throw new Error('Public feed query failed');
    // The gateway rewrites req.url; construct the actual public endpoint rather than its internal HTTP address.
    const selfUrl = new URL('/functions/v1/rss-feed', PUBLIC_FUNCTION_ORIGIN);
    if (url.searchParams.has('feed')) selfUrl.searchParams.set('feed', parsed.data.feed);
    const xml = renderFeed(parsed.data.feed, [...(cy.data ?? []), ...(gr.data ?? [])], stories.data ?? [], selfUrl.toString(), now);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(xml));
    const etag = '"' + Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('') + '"';
    const responseHeaders = { ...headers, 'Cache-Control': `public, max-age=${CACHE_SECONDS}, s-maxage=${CACHE_SECONDS}`, ETag: etag };
    if (req.headers.get('If-None-Match')?.split(',').map((v) => v.trim().replace(/^W\//, '')).some((v) => v === etag || v === '*')) return new Response(null, { status: 304, headers: responseHeaders });
    return new Response(req.method === 'HEAD' ? null : xml, { headers: responseHeaders });
  } catch (error) {
    console.error('RSS unavailable:', error instanceof Error ? error.message : 'Unknown error');
    return errorResponse(503, 'RSS temporarily unavailable. Please retry later.');
  }
});
