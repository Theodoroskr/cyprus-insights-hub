# Daily automatic update of the company directory from data.gov.cy

## What already exists (checked today)

- The automatic import from the official Registrar of Companies files on data.gov.cy is already built and working. It ran this morning and added 140,615 companies; no manual CSV upload is involved.
- It currently runs once a week (Sundays, 04:30 UTC).
- Before importing, it asks data.gov.cy when the two official files were last changed. If nothing changed since the last successful import, it stops immediately and does no work.
- The official files were last changed on 2 December 2026, so they are not refreshed every day by the Registrar.

## What changes

1. Move the check from weekly to daily (every day at 03:36 UTC, 05:36 Cyprus time), so a new official file is picked up within a day of the Registrar publishing it instead of up to a week later.
2. On days when the official files are unchanged, the job only asks for the file dates and stops. A full import runs only when the Registrar has published a new file.
3. Update the entry in the admin Open Data sources list from "weekly (Sunday)" to "daily", so the daily health check and its admin alert judge the source by the new rhythm.
4. Leave every import rule as it is: only active companies and those under a reminder letter are added, dissolved companies stay out, names and curated licence/news details are never overwritten, and only one import can run at a time.

## What to expect

- The directory will not change every day. It changes whenever the Registrar publishes a new file; the daily check just removes the waiting time.
- Running cost stays close to today's: one very short check a day, and a full import (about nine minutes) only when there is new data.

## Technical details

- Replace managed schedule `company-register-weekly` (id 57, `30 4 * * 0`, target `ingest-company-register`, body `{}`) with `company-register-daily` at `36 3 * * *`, same target and body; delete the weekly one after the daily one is created.
- Move the "files unchanged" decision out of `ingest-company-register/index.ts` into a small pure function in `_shared/companyRegister.ts` and cover it with a test in `src/test/companyRegister.test.ts` (unchanged → skip, either file changed → import, `force` → import). Redeploy the function.
- Update `open_data_sources` row `drcor-company-register`: `check_frequency = 'daily'`; first read how `check-open-data-health` uses `check_frequency`/`max_staleness_days` and keep the staleness window aligned with the Registrar's publishing rhythm rather than the check rhythm.
- Verify: call the function once and confirm it answers "official files unchanged", that `last_checked_at` moves, and that no new row appears in `registrar_import_runs`; confirm the schedule list shows only the daily job.
- Update wording from weekly to daily in the root `AGENTS.md` register rule, the function's `AGENTS.md`, the memory note on the register import, and `roadmap.md`.

## Optional ideas

- Admin bell notification each time a new official file is imported, with the number of companies added and statuses changed.
