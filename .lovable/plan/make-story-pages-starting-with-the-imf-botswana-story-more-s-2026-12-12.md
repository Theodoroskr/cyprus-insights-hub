# Make story pages (starting with the IMF Botswana story) more search-friendly

## What the page already does well
Its own address, a readable web link, a search description, the publish and update dates, and the story details that Google News reads (story type, publisher, source link) are all in place.

## What holds this story back
- **Headline is the press-release title** ("IMF Staff Completes 2026 Article IV Mission to Botswana"): it doesn't say the news people search for (Botswana growth forecast 3% for 2026).
- **Filed under SME**: a Botswana economy story sits in the wrong section, so Google gets a confusing section label and the wrong related links.
- **No picture**: story pages without an image rarely get the large picture in Google News and Discover.
- **Duplicate tags** ("IMF" and "imf", plus "global").
- **Copy of an official press release**: Google tends to rank the IMF's own page first, so the story needs its own angle (what it means for Cyprus and EU readers) to rank.
- **Breadcrumb always says "News"** instead of the story's section.

## Changes
1. **Search headline**: keep the on-page headline, but give search engines a clearer search title made from the key fact in the summary (e.g. "Botswana economy to grow 3% in 2026, IMF says"). Made automatically for new stories; the editor can change it.
2. **Section fix**: correct this story to Economy/International, and stop the collector filing IMF/World Bank country reports under SME.
3. **Picture**: when a story has none, use a generated newspaper-style illustration as its share and search image, labelled "Illustration".
4. **Tag clean-up**: merge tags that differ only by capital letters, drop the edition words ("global") from public tags.
5. **Section breadcrumb**: Home › section › story.
6. **"Why it matters for Cyprus" line** on international official-source stories, so the page offers more than the press release.
7. **Related stories** block linking 3–4 stories from the same section/topic.

## Checks
- The story page shows the new search title, correct section, a picture and clean tags; the preview copy that search robots read matches.
- Tests for the search-title and tag-merge rules.
- Google's Rich Results test on the published page (after publishing).

## Technical details
- New nullable `cna_articles.seo_title` (≤65 chars), filled at collection time; `SEOHead` title and `NewsArticle.headline` use it when set; postbuild `generate-story-previews.ts` uses the same.
- Vertical rule in the collector for IMF/World Bank/OECD country releases; one-off update of this row only.
- `previewImage` falls back to the `pageImages` illustration pool.
- Tag normaliser shared by page, JSON-LD `keywords` and previews.
- Breadcrumb from `verticalLabel[article.vertical]` with its hub link.
