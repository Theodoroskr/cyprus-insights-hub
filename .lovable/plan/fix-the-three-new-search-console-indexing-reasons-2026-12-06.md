# Fix the three new Search Console indexing reasons

## What I found
- **Page with redirect:** `businesshub.cy` and `www.bhubnetwork.com` forward to `bhubnetwork.com` on purpose, and short `/article/<id>` links forward to the full address. These redirects are expected. It's only a problem if the sitemaps, RSS feeds or the site's own links still point at a redirecting address.
- **Soft 404:** an address that doesn't exist, such as a deleted story or an unknown company, still returns "OK" with a "not found" screen. Google counts that as a soft 404.
- **Duplicate without user-selected canonical:** the HTML Google first receives for many pages has no canonical tag. The tag only appears after the page loads. Examples are the `/news/<slug>` pages, `?lang=en` Greece pages and resource pages. Google then picks one copy itself.

## Steps
1. Pull Google's example addresses for each of the three reasons from Search Console, so each fix targets real pages.
2. **Redirects:** make sure sitemaps, RSS feeds and site links only list the final `bhubnetwork.com/...` address. Fix any old short or `www` links. Leave the deliberate domain forwarding as it is.
3. **Soft 404s:**
   - Add a "do not index" tag to the not-found screen.
   - In the page snapshot Google sees, return a real "not found" status for missing stories, companies, resources and people.
   - Drop removed pages from the sitemaps.
4. **Canonicals:**
   - Add a canonical and a description to the snapshot Google sees for every page type in the sitemaps: stories, news, resources, companies, sections and Greece pages.
   - English Greece pages (`?lang=en`) point to their own address and link to the Greek version as its language alternate, so they don't count as duplicates.
5. Retest the example addresses, publish, then ask Google to re-check them ("Validate fix" in Search Console).

## Technical details
- The not-found screen (`NotFound`) and the "record missing" states of the story, company and resource pages get `noindex` through the existing head-tag helpers.
- The pre-render function and Cloudflare worker return a 404 status when the record is missing, and add `rel=canonical`, `og:url` and `hreflang` from `canonicalUrl()`.
- Check that the sitemap and RSS builders never output id-only or non-primary-domain URLs. Add a test.
