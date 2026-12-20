# Monthly automatic update of the company directory from data.gov.cy

## What already exists (checked today)

- The automatic import from the official Registrar of Companies files on data.gov.cy is already built and working. It ran this morning and added 140,615 companies; no manual CSV upload is involved.
- It currently runs once a week (Sundays, 04:30 UTC).
- Before importing, it asks data.gov.cy when the two official files were last changed. If nothing changed since the last successful import, it stops immediately and does no work.
- The official files were last changed on 2 December 2026.

## What changes

1. Move the automatic update from weekly to once a month: on the 5th of each month at 03:36 UTC (05:36 Cyprus time).
2. If the Registrar has not published a new file by that day, the job stops without changing anything and tries again the following month.
3. Update the entry in the admin Open Data sources list from "weekly (Sunday)" to "monthly (5th)", so the health check and its admin alert judge the source by the new rhythm.
4. Leave every import rule as it is: only active companies and those under a reminder letter are added, dissolved companies stay out, names and curated licence/news details are never overwritten, and only one import can run at a time.

## What to expect

- New companies and status changes appear in the directory once a month, a few days after the start of the month.
- If the Registrar publishes its file later than the 5th, that update reaches the directory the following month. An admin can still start an import by hand at any time.

## Technical details

- Replace managed schedule `company-register-weekly` (id 57, `30 4 * * 0`, target `ingest-company-register`, body `{}`) with `company-register-monthly` at `36 3 5 * *`, same target and body; delete the weekly one after the monthly one is created.
- Move the "files unchanged" decision out of `ingest-company-register/index.ts` into a small pure function in `_shared/companyRegister.ts` and cover it with a test in `src/test/companyRegister.test.ts` (unchanged → skip, either file changed → import, `force` → import). Redeploy the function.
- Update `open_data_sources` row `drcor-company-register`: `check_frequency = 'monthly (5th)'`; first read how `check-open-data-health` uses `check_frequency`/`max_staleness_days` (currently 60) and confirm a monthly check does not raise a false "Missed check" alert.
- Verify: call the function once and confirm it answers "official files unchanged", that `last_checked_at` moves, and that no new row appears in `registrar_import_runs`; confirm the schedule list shows only the monthly job.
- Update wording from weekly to monthly in the root `AGENTS.md` register rule, the function's `AGENTS.md`, the memory note on the register import, and `roadmap.md`.

## Optional ideas

- A second check mid-month (the 20th) to catch a file published after the 5th; it does no work when nothing changed.
- Admin bell notification each time a new official file is imported, with the number of companies added and statuses changed.
