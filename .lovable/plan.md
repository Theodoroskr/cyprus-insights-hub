# Newspaper-style top of the page, and no repeated headlines

## Why the top still looks like that
The newspaper styling only covers the page body. The strips above it are still the old site parts. Every page shares them, so I didn't touch them:
- the gold "Latest news" label on the scrolling headlines,
- the dark blue bar with Advertise, Submit Press Release and Contact,
- the banner frame with rounded corners and a grey box,
- the dark blue "BHub Network" strip with the edition switcher.

That's why your screenshot shows a modern website at the top and a newspaper below it.

## What I suggest
1. **Restyle the top strips as a newspaper header, on every page.** The site header shows on all pages, and every main page already has the newspaper look.
   - Latest news: an ink-black label on newsprint, with a thin rule underneath instead of the gold block.
   - Advertise / Contact bar: newsprint background, small capital letters and thin dividers instead of solid dark blue.
   - Banner frame: square corners, a thin ink border and a small "Advertisement" label, with no grey rounded box. Banner sizes and bookings stay the same.
   - BHub Network strip and edition switcher: ink text on newsprint, with a double rule below. The current edition is underlined instead of shown as a white pill.
   - Main menu: kept as it is, already with serif-friendly small capitals; only the colours change to match.
2. **Make Sections and The Hubs skip stories already shown higher up on the homepage.** That covers all four newspaper sections (Front Page, Markets & FinTech, Energy & Property, Regulatory Gazette), What's News and Most Read, so no headline appears twice on the homepage. The Greece and International front pages don't have Sections or The Hubs, so nothing changes there.

## Checks
- Homepage, Greece and International at desktop and phone size: the top strips use the newspaper look, nothing overflows, and the error screen doesn't appear.
- Homepage: no story link appears both in the newspaper and in Sections or The Hubs.
- The no-repeat rule gets its own test.

## Technical details
- Restyle `NewsTicker.tsx`, `UtilityBar.tsx`, the `AdSlot.tsx` placeholder and banner frame, and the network strip in `TopNavigation.tsx`, using `--newsprint`/`--ink` tokens. AdSlot sizes and slot IDs stay the same.
- `BroadsheetEdition` gets an `onShown(ids)` callback, fired with the ids from every section plus `whatsNewsPicks` and Most Read. `Index.tsx` keeps them in state and passes `exclude` into `SectionBanners`/`HubTripleRow`.
- `pickPerSection(rows, keys, n, exclude)` skips excluded ids. `useSectionStories` fetches a larger pool (limit 200) so there's enough left after excluding, and puts the exclude set in its queryKey.
- Update the rule in `src/AGENTS.md`.
