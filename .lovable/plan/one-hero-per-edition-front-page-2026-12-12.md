# One hero per edition front page

## The problem
Each edition front page now has two openings stacked on top of each other: the old intro and the newspaper.

```text
Cyprus home        Trending bar (date, "Cyprus Edition") + category tabs  -> then newspaper dateline (date, editions) + section tabs
Greece             Big title + description                                -> then newspaper
International      "International edition" label, big title, 2 buttons    -> then newspaper
```
So you see the date twice, the edition name twice and two rows of tabs.

## The rule
The newspaper is the only hero. Above it go just the site bar, menu and top banner.

## Changes
- **Cyprus home:** keep the Trending topics but move them into one thin line inside the newspaper, under the section tabs. Remove the duplicate date, "Cyprus Edition" label and Premium pill (they're already in the dateline and menu). Remove the separate category tab row, because the newspaper sections replace it. The category pages stay reachable from the menu.
- **Greece:** remove the big title and description. The Greece pulse banner stays. The page title stays available for screen readers and search engines.
- **International:** remove the label, big title, description and the two buttons. "Explore markets" is already the Markets menu item. The brief is section B of the newspaper.
- All three keep one hidden page heading for search engines and screen readers.

## Check
Open the Cyprus, Greece and International front pages in the browser on desktop and phone. Confirm one date, one edition line, one set of tabs, and that the top banner is still in place.

## Technical details
- `Index.tsx`: drop `HeroBanner` and `VerticalNavigator`. Pass trending tags to `BroadsheetEdition` via an optional `topics` prop that renders under the tabs (compact only). Keep an `sr-only` h1.
- `GreecePage.tsx` Home: turn the h1 into `sr-only`, remove the `<p>`.
- `InternationalPage.tsx`: turn the intro h1 into `sr-only`, remove the label, `<p>` and buttons, and drop the `briefTarget`.
- Update the `src/AGENTS.md` rule: the newspaper is the sole hero on edition front pages.
