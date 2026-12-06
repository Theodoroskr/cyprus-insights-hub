# First LinkedIn executive briefs with full text

## Goal
Publish today's 08:30 Cyprus & EU regulatory brief and 13:30 Greece tenders radar on the BusinessHub LinkedIn page as complete, readable posts. A reader gets the whole story in the post itself; links stay only as the source and "read more".

## What changes in the posts
Regulatory brief (up to 3 items):
- Full English title and full summary, with no "…" cut-offs.
- Who it is for and the action to take, when an editor has reviewed it; otherwise the "Not yet reviewed by an editor" label stays.
- Source deadline when the regulator gives one.
- Official source link, then the BusinessHub page as "Read more".

Tenders radar (up to 3 tenders):
- Full English title and buyer, budget (ex VAT) or "Not stated", deadline in Athens time.
- A short English description of what is being bought, when one exists in the notice.
- Official notice link, then one link to all open opportunities.

Both posts keep the closing notes ("not legal advice", "the official Greek notice governs") and stay under LinkedIn's 3,000-character limit by including fewer items rather than cutting text mid-sentence.

## Sending the first posts
1. Preview both posts in the admin LinkedIn panel and show you the full text before anything goes out.
2. After your approval, post the regulatory brief now (today's 08:30 slot has passed) and the tenders radar at 13:30 Cyprus time, through the existing schedule.
3. Confirm both appear on the LinkedIn page and in the brief history, once each.

## Technical details
- `supabase/functions/_shared/executiveBriefs.ts`: remove the 160/320/180/140-character `clean` caps in favour of whole sentences; add a total-length check that drops the last item if the post would exceed 3,000 characters; add tender description from the stored notice text if available (verify the column first, else omit).
- Update tests: no "…" in output, length cap respected, unreviewed label kept.
- Manual first send through `post-linkedin-briefs` as trusted caller with `kind=regulatory`; the reservation row prevents a second regulatory post today.
