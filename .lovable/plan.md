# Publish every collected story automatically, and finish the refund fix

## 1. Automatic publishing for all active sources

Today 73 of the 113 active news sources publish on their own. The other 40, including IPE, wait for an editor. After this change all 113 publish new stories as soon as they are collected.

**What to expect**
- About 15 more stories a day, based on the last 14 days (210 stories from these 40 sources).
- The Block would be the largest, with about 6 a day, mostly crypto news. EU Council, World Bank and EUR-Lex follow with 1 to 2 a day each.
- IPE adds about 2 a week. These are training pages and course listings as well as seminars.

**What stays the same**
- Stories already waiting as drafts stay drafts. Only stories collected after the change publish automatically.
- Garbled text is still held for an editor. Duplicates, error pages and non-story pages are still rejected.
- Sources that are paused or still waiting for reuse permission stay off.
- Facebook, LinkedIn and X keep their current daily limits, but the new stories can now be chosen for those posts.
- A source you add later still has its own "Publish without review" choice.
- ComplianceHub, Funding, Company Announcements and the blog keep their own review rules.

You can switch any single source back to review in Editorial → Sources.

## 2. Let paid-for articles continue after a partial refund

The code review found that articles left without a credit after a partial refund still count against the credits that remain. This blocks the articles that are still paid for, and the others cannot use a new package.

- When credits are withdrawn, uncovered articles release their credit until the rest fit.
- Articles furthest from publication are released first. Scheduled ones go last, starting with the latest date.
- Released articles that were in review, approved or scheduled go back to the buyer as "Changes requested", with a note. They can be resubmitted with any available credit.
- Articles already live are not touched.

There are no marketplace orders yet, so no buyer is affected.

## Checks

- Confirm all 113 active sources are on, and that paused and permission-pending sources did not change.
- Confirm the number of existing drafts did not change because of the switch.
- After the next collection run, confirm that a new story from one of the 40 sources went live. If none arrives in time, I will say so.
- Rehearse the refund rules and undo everything afterwards: 5 scheduled articles with 2 credits refunded (3 can be rescheduled, 2 can use a new package), the same case with articles in review, a full refund, and a dispute that is won.
- Run the existing marketplace and source tests.

Both changes take effect without publishing the site again.

## Technical details

- Data update: `content_sources` set `auto_publish = true` where `active` and `access_status = 'active'` and not already on. No change to `scrape-sources`; it already applies `auto_publish` with `articleQualityProblem`.
- New migration replaces `mp_sync_credit_reversal`: the pull-back loop covers every unpublished article on the lot, sets `lot_id = null`, and deactivates the linked `sponsored_content` for future scheduled ones. Grants stay service-role only. `mp_articles_credit_check` and `mp_submit_article` are unchanged.
- `src/AGENTS.md`: update the EnergyHub rule that says energy sources use `auto_publish=false`.
- Memory: replace the EU-regulator auto-publish note with the wider rule, dated 30 December 2026.

## Optional ideas

- Keep The Block on review, or limit it to stories about Cyprus or EU regulation, if crypto news starts to crowd the FinTech pages.
