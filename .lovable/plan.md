# Fix or remove the failing news sources

Several failures come from a doubled address: the page path is stored twice (e.g. `.../investor-relations/en/group/investor-relations`), which is why those sites answer "page not found". Others point to pages with no news list or block automated reading.

## Re-establish (fix the address, retry once)
- Bank of Greece — Monetary & Banking Statistics, Bank of Greece — Open Data, Eurobank IR, NBG IR, ΕΣΠΑ call planning, GSRI calls: remove the doubled path, then retry.
- DSA Cyprus, OECD SMEs: find the current news page on the official site and update it; delete if none exists.
- Alpha Bank Cyprus (HTTP 500), Hellenic Capital Market Commission (connection error), ICPAC, OECD (temporary errors): retry once; keep if it collects, otherwise pause with a note.
- Euronext Athens announcements: point it at the official announcements list page and retry.
- TSOC: locate its announcements page; delete if none.

## Delete
- ΓΕΜΗ public search — it is a company search, not news; GEMI figures already come from the dedicated importer.
- EU Publications Office (no news list) and Sifted (blocks readers) — already paused, remove.

## Keep as is
- EAC (paused for review on purpose), pending/licence-pending and reference-only sources.

## Technical details
- Fix stored addresses in `content_sources` so `url` holds the site and `scrape_path` only the path; add a guard in the Sources form/save (`src/lib/contentSource.ts`) that strips a repeated path, with a small test.
- Re-run collection per fixed source through the existing per-source scrape and report which ones now collect.
- Deletions remove only the source row; already-published stories stay.
