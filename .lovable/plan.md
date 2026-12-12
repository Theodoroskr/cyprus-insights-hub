# Reading time on every story preview, plus newspaper-style banners and footer

## 1. "X min read" on every story preview
Every place that lists stories gets the same small line: topic on the left, and the time plus "X MIN READ" on the right (in Greek, "X ΛΕΠΤΑ"). The newspaper front pages already show it.

The new places are:
- All News and the hub pages: FinTech, Compliance, RegTech, Energy, SME and Tourism news
- The Greece and International lists below their newspapers
- Search results, Read next and related stories on story pages, company and announcement pages
- Homepage Sections, The Hubs and Business Index
- What's News and Most Read

Reading time is counted from the full story text (200 words a minute), so it's the same number on every page. Stories with no full text show no reading time, so nothing is guessed.

## 2. One newspaper style for the remaining parts
- **Banners:** every banner place gets a square frame with thin ink rules and a small "Advertisement" label. Empty places show "Advertise here" in the same style. This covers in-story, sidebar, leaderboard, partner strip, sponsored story card, insight banners and the Academy, Premium and Compliance promos. Promos keep their wording and links, but use ink and newsprint colours with square corners instead of coloured gradients and rounded buttons. Banner sizes, places and bookings stay exactly as they are.
- **Footer:** dark ink background in place of navy, with a double rule above it. Column headings are in small capitals, links are serif, social icons are square and there's thin dividers between the columns. Every link, the email address and the RSS links stay the same.
- **Leftover modern bits** on the hub, list and search pages: rounded cards, shadows, gold buttons and coloured pills become square corners, thin rules and ink buttons. The layout of each page stays the same.

## 3. Checks
- Homepage, All News, FinTech, Greece, International, a story page and Search on desktop and phone: reading time shows on the previews, nothing sticks out past the edge of the screen, and no error screen appears.
- Banners show in the new frame, both filled and empty.
- A test that the reading time comes from the full text and is left out when there is none.

## Technical details
- Migration: add `cna_articles.reading_minutes` as a stored generated column, `greatest(1, ceil(word_count(body_markdown)/200))`, or null when the body is empty. List queries select it, so they don't need to download story bodies. `readingMinutes()` in `src/lib/storyHooks.ts` stays the fallback for rows that already have the body loaded.
- Add a shared `StoryMeta` (kicker + time + minutes), used by `BroadsheetPage`, `IntlBlocks`, `GreecePage` lists, `HubNewsBlock`, `HubLeadStories`, `NewsListPage`, `SearchResults`/`SearchPage`, `SectionHeadlines`, `BroadsheetExtras`, `ArticlePage` Read next, and the company/announcement story lists. Add `reading_minutes` to each select.
- Banners: restyle `AdSlot`, `LeaderboardAdSlot`, `LeaderboardBanner`, `SidebarBanner`, `PartnerStrip`, `SponsoredStoryCard`, `NativeAdCard`, `InsightBanner`, `PremiumCTABanner`, `ComplianceSuiteBanner`, `OperationaliseBanner` with `--ink`/`--newsprint`, and add a shared `.print-frame` class in `src/index.css`. Slot ids stay the same.
- Footer: `Footer.tsx` restyle only.
- Update the rules in `src/AGENTS.md`.
