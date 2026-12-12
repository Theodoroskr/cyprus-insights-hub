# Clean leftover website lists out of uhc.gr stories

## What's wrong
The story "Misleading emails request payment in the name of GEMI" comes from uhc.gr (the Hellenic Chambers' site). Under the real article text, the stored story also carries that site's sidebar lists: «ΑΡΘΡΑ ΠΡΟΕΔΡΟΥ», «ΕΠΙΜΕΛΗΤΗΡΙΑΚΑ ΝΕΑ», «ΠΡΟΣΦΑΤΑ ΝΕΑ», «ΠΡΟΤΕΙΝΟΜΕΝΑ ΑΡΘΡΑ», «ΑΠΟΨΕΙΣ», with rows of thumbnails and bare dates. I checked the database: all 19 uhc.gr stories have this, in both the Greek and English text.

## Fix
1. **Stop it on new stories:** the scraper's cleaner already cuts English footer headings like "Related news". It will also cut at these Greek sidebar headings and their English translations ("Recent news", "Recommended articles", "Chamber news", "President's articles", "Opinions"). It will also remove runs of picture-only or date-only lines with no text.
2. **Clean the 19 existing uhc.gr stories:** re-run the cleaner on their stored Greek and English text. Headline, summary, dates and links stay as they are.
3. **Check other sources:** search every stored story for the same headings or for date-only lines. Clean any that turn up the same way, and list them in my reply.
4. **Test:** add a small test using this story's real text. It checks that the article paragraphs stay and the sidebar lists are gone.

## Technical details
- `supabase/functions/scrape-sources/cleanArticleMarkdown.ts`: extend `FOOTER_HEADING` with the Greek and English section names (matched as `##` headings or uppercase lines on their own). Add a filter that drops blocks that are only an image, only a date, or an image followed by a date.
- One-off backfill through a data update on `cna_articles` (`body_markdown`, `body_el`) for `source_url like 'https://uhc.gr%'`. The cleaned text is computed by the same function, run locally with bun, so the stored result matches what new scrapes produce.
- Redeploy `scrape-sources`.
