# Article SEO and cleanup

- Enrichment streams through the AI Gateway SDK with the existing model and validates a required nonempty `seo_title`; fallbacks use `_shared/storySearchTitle.ts`. Why: every scraped story has a safe factual search title without changing its URL.
- Keep the markdown cleaner byte-identical to `src/lib/cleanArticleMarkdown.ts`, including whole English/Greek player-control removal before paragraph selection. Why: captions must not masquerade as the article opening.
- Enrichment also returns "who is affected" and one key date (`affected_parties`, `key_date`, `key_date_label`); `keyFacts` keeps a date only when it is upcoming, labelled and written in the story text (`dateStatedIn`). Shown on English story pages only. Why: no invented or stale deadlines.
- ECB listing uses its official RSS before the scraper fallback; Commission Tourism accepts only dated `/news/` pages. New official-source reuse permissions cover text only. Why: script-driven indexes and evergreen links must not masquerade as news, and separate photo rights are not assumed.

- Bank of Cyprus, MOKAS, RES Fund, Energy Service, EAC and Alpha Bank Cyprus are read by rule in `datedListing.ts` (dated stories from the last 120 days, no AI), and keep their own release date as `published_at`. Why: AI extraction published section pages as news, and old releases must not look (or be shared) as new.

- Story duplicate keys use `storySourceKey` (`listingPage.ts`): Greek letters are retained and very short headline keys fall back to the story address; canonical URL and content-hash checks still apply. Why: unrelated Greek headlines must not collapse to the same digits, such as the year.
