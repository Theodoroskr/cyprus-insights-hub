# Opportunity notices (TED, World Bank, EBRD, ΕΣΠΑ)
- TED (buyer country Greece, open contract notices) and World Bank (English, open procurement notices) come only from their official APIs, parsed in `_shared/opportunityNotices.ts`; one row per (source, reference), upserted daily. Why: official open data, reruns never duplicate.
- EBRD ECEPP and espa.gr block automated access, so their rows are entered by admins (`origin='manual'`) with the official link; never scraped. Why: no collection without access.
- Only euro values are stored; missing values stay blank. A failed run keeps stored rows and writes the error on its `open_data_sources` row. Why: no guessed figures, no silent gaps.
