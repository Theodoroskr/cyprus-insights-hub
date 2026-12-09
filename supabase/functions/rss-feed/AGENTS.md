# Live RSS
- This unauthenticated read-only endpoint uses anonymous credentials, RLS, explicit published filters and release dates; never use service-role credentials or forward caller auth. Why: drafts and private data must never enter a public feed.
- The renderer is generated with `bun run rss:runtime` from the existing frontend feed helpers; run that command after changes to those helpers. Why: static and live feeds must keep identical canonical URLs and edition mix rules.
- Cache successful feeds for ten minutes, use stable canonical GUIDs and ETags, and never cache errors. Why: readers detect new stories without duplicate posts or frozen failures.
- Lovable static hosting does not proxy `/rss.xml` to this function; preserve static feeds until an external domain proxy is configured. Why: existing subscriber links must remain valid.
