# Add @followers to every automatic Facebook post

## What changes
- Every post the site publishes automatically on the BusinessHub Facebook page ends with a line saying **@followers**:
  - news stories
  - the daily official-figures post
  - the two daily ComplianceHub posts
- LinkedIn and X posts stay as they are.
- The previews in the Facebook admin panel show the tag too, so you see exactly what will be posted.
- Posts already published are not changed.

## Caveat
Facebook may treat @followers sent by automatic posting as plain text, so your followers may not get a notification. After the first post goes out, check it on the page. If the tag doesn't turn blue, it works only when you post by hand.

## Technical details
- Add one shared `withFollowersTag(text)` helper to `_shared/facebookPosting.ts`. It adds `\n\n@followers` once and never doubles it.
- Apply it in `buildPostMessage` and `buildPhotoCaption`, and in the Facebook branch of `longMessage` in `_shared/dataPosts.ts` and `_shared/compliancePosts.ts`.
- Add one test: Facebook text contains @followers exactly once, LinkedIn/X text never does.
- Redeploy `post-to-facebook`, `post-data-highlight` and `post-compliance-updates`.
