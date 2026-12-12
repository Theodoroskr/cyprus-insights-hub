# Clickable story cards and correct flag pictures

## 1. Whole story clickable
On the Cyprus, Greece and International newspaper front pages, clicking a story's picture, its summary text or its key-number pill opens the full story, the same as clicking the headline. Today only the headline opens it.
- The "Follow topic" buttons stay separate, so clicking them still follows the topic and does not open the story.
- The same applies to the lower lists (What's News, Most Read, Sections, The Hubs, Companies in the news) wherever a picture or summary sits next to a headline link.

## 2. Flag pictures fill the frame, in headline order
On "Armenia – Cyprus From Business Opportunities to Joint Action", the two flags are shrunk inside grey bands above and below them, and Cyprus comes first even though the headline names Armenia first.
- Each flag fills its half of the picture edge to edge, with no grey bands. A small part of the flag's edges may be cropped.
- Flags appear in the order the countries are named in the headline: Armenia on the left, Cyprus on the right.
- The Cyprus flag keeps its white background, island and olive branches. A thin ink outline around the picture keeps the white edge visible on newsprint.

## Checks
- A test for the order rule: "Armenia – Cyprus …" gives Armenia, Cyprus; "Cyprus and Greece …" gives Cyprus, Greece.
- In the browser at desktop and phone width: clicking that story's picture and summary opens its article page; the flag picture shows no grey bands.

## Technical details
- `src/pages/BroadsheetPage.tsx` `Story`: wrap the figure, summary and metric in the same `Link to={href(a)}` (one `group` link around headline, figure and text), keeping the kicker and `StoryFollowRow` outside so there are no nested interactive elements.
- Same pattern in `BroadsheetExtras.tsx`, `SectionHeadlines.tsx`, `DirectoryPreview.tsx` where an image or summary sits outside the link.
- `src/lib/storyFlags.ts`: `found()` returns codes sorted by first match index in the text instead of `RULES` order. `flagArt` embeds each flag as a nested `<svg x y width height viewBox="0 0 513 342" preserveAspectRatio="xMidYMid slice">` with the flag's inner markup (a data-URI `<image>` ignores `slice` because the flag's own root uses its default "meet" fit). Remove the `#eee` backing; add a 2px ink border on the figure.
- Extend `src/test/storyFlags.test.ts` with the order cases.
