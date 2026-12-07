# Editor article translation
- This function returns reviewable translations to NewStoryDialog only, never writes or publishes an article. Validate admin/trusted callers before AI use. Why: editors retain control of issued claims.
- The input/output limits in schema.ts and src/lib/articleTranslationSchema.ts must stay aligned. Why: Deno needs npm imports while the browser uses package imports.
- Translation changes only target-language text, preserves source text and edition, and retains both languages on cna_articles regardless of edition. Why: language is not syndication.
