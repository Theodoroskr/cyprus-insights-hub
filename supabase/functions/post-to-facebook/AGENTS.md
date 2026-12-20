# post-to-facebook
- Facebook auto-posting: hourly `post-to-facebook` (07:00–21:00 Cyprus) posts new `cna_articles` within the admin daily limit, max 3 per run, once per article (`facebook_posts`, rules in `_shared/facebookPosting.ts`); Greek text, `?lang=el` links; token only in the connector. Why: no duplicates, floods or stored tokens.
