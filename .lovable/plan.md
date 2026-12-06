# Send today's two LinkedIn briefs now and check them

## Goal
Post today's regulatory brief and Greece tender radar to the BusinessHub LinkedIn company page now, then confirm each post shows the full text.

## Steps
1. Preview both briefs and read the full text before sending. Stop if either one has no items or looks wrong.
2. Post the regulatory brief now. Today's 08:30 Cyprus slot has already passed.
3. Post the tender radar now. This is earlier than its 13:30 Cyprus slot. Today's record already counts as sent, so the 13:30 schedule will skip it and not post it twice.
4. Open both posts on LinkedIn and check that:
   - every headline, summary, buyer, budget and deadline appears in full, with no "…" cut-offs
   - the official source link and "Read more" link come after each item
   - the closing notes are there
   - each brief was posted only once
5. Report back with both post texts and their links.

## Risks
- If a post fails in an unclear way, I won't retry it, because that could post it twice. I'll check LinkedIn first and tell you what I find.
- LinkedIn may shorten long posts behind a "see more" link. The full text is still inside the post.

## Technical details
- Send each brief with the `send_now` action of `post-linkedin-briefs`. It needs the signed-in admin session or the trusted cron caller. Run `preview` first.
- To check the posts, fetch them through the existing LinkedIn connection, then compare them with `linkedin_executive_briefs` history: one row per kind for today, with a post id.
- No code changes.
