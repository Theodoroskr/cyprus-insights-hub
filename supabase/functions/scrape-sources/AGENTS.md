# Article SEO and cleanup

- Enrichment streams through the AI Gateway SDK with the existing model and validates a required nonempty `seo_title`; fallbacks use `_shared/storySearchTitle.ts`. Why: every scraped story has a safe factual search title without changing its URL.
- Keep the markdown cleaner byte-identical to `src/lib/cleanArticleMarkdown.ts`, including whole English/Greek player-control removal before paragraph selection. Why: captions must not masquerade as the article opening.
