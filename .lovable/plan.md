# One picture per newspaper story

The story you opened carries 14 pictures copied from the publisher's page (related-story thumbnails, logos, repeats of the main photo). The newspaper inside page prints all of them inside the text.

## What changes
- The newspaper inside page shows only the one main picture at the top.
- Pictures inside the story text are left out, so no repeats and no unrelated thumbnails.
- If a story has no picture of its own, the generic "Illustration" photo stays as now.

## Technical details
- `src/pages/BroadsheetStoryPage.tsx`: pass `components={{ img: () => null }}` to `ReactMarkdown` (and drop image-only links/paragraphs left empty).
- Stored story text is not changed; the normal article page keeps its gallery.
- Check in the browser on this story: exactly one picture on the page.

## Optional ideas
- Apply the same rule to the normal article page's in-text gallery.
