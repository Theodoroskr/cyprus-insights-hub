# BusinessHub Jobs rules

- BusinessHub Jobs (`/jobs`, `/greece/jobs`, `src/lib/jobs.ts`): every status, credit and launch rule lives in the `job_*` database functions (no direct table writes); `job_visible()` alone decides who sees a vacancy, mirrored by `seesUnlaunched`. Checkout reuses `marketplace-checkout`/`payments-webhook`. Why: screens cannot bypass review, credits or a country's launch switch.
