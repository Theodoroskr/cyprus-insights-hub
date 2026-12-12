# No repeated pictures on the newspaper front page

Today every story without its own photo gets one of only four newspaper pictures, so the lead and several Analysis stories often show the same one. A publisher photo that two stories share can also repeat.

## What changes
- Each front-page section (A–D) never shows the same picture twice.
- Stories without their own photo draw from all the site's existing AI pictures: the 16 hub photos used elsewhere on the site (business, compliance, FinTech, RegTech) plus the 4 newspaper photos, matched to the story's topic first.
- If a publisher photo already appears higher on the page, the later story gets a different picture instead.
- Generated pictures keep the small "Illustration" label; real photos don't.
- The inside story page keeps its single main picture.

## Technical details
- `src/lib/broadsheetArt.ts`: new `pageImages(stories)` that walks the stories shown with a picture (lead, then Analysis items with `withImage`) in order. Each gets `ownStoryImage(image_url)` if unused, else the first unused picture from a topic-ordered pool: matching `broadsheet/*` art + `assets/fallback/branded/<hub>-n.jpg` (via the same alias map as `fallbackImage.ts`), then the rest of the pool. It returns `{src, illustration}` per story id.
- `src/pages/BroadsheetPage.tsx`: compute it once per section and pass `img` into `Story` instead of choosing inside it.
- `src/test/broadsheetImages.test.ts`: tests that no two stories on a page get the same picture, that duplicate publisher photos are replaced, and that the topic matches first.
- Check in the browser: on each of sections A–D, every picture's address is unique.
