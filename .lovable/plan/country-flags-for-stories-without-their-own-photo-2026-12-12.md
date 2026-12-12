# Country flags for stories without their own photo

## What changes
- A story with no photo of its own that names one or two countries in its **headline** gets a flag picture instead of the generic illustration: one flag full-width, or two flags side by side split by a thin rule (e.g. Cyprus | Armenia).
- Zero countries, or three or more, keep the current illustration.
- Stories with their own photo never change.
- Applies everywhere a fallback picture is chosen: the Cyprus, Greece and International newspapers, story lists, and the story page's main picture.
- Caption reads "Flags" (Greek: "Σημαίες") instead of "Illustration". On a page, the same flag pairing is not shown twice, so the rule against repeated pictures still holds.

## How countries are found
- From a fixed list of country names in English and Greek, plus common forms such as "Cypriot" and "Greek", and capitals such as "Athens" and "Ankara".
- Headline first. If the headline names none, the summary is checked. The story body is never read, because it often mentions countries in passing.
- Cyprus stories that name only one other country show both flags (Cyprus + that country) only when the headline names Cyprus as well. Otherwise only the named country's flag is used.

## Technical details
- Use the `country-flag-icons` package (official SVG flags, no network calls), with a new `src/lib/storyFlags.ts`: `storyCountries(title, summary)` returns the ISO codes, and `flagArt(codes)` returns the image spec.
- New `FlagArt` component renders 1–2 SVGs in a 16:9 frame. Hook it into `pageImages` (`src/lib/broadsheetArt.ts`) and `listImage`/`storyImage` (`src/lib/fallbackImage.ts`) ahead of the generated-art pool. Image results gain a `flags?: string[]` field.
- Tests in `src/test/storyFlags.test.ts`: one country, two countries, three (no flags), Greek names, a body-only mention (ignored), and a story with its own photo (unchanged).
- Browser check on `/`, `/intl` and `/greece` at desktop and phone width.
