# Fix tables on newspaper story pages

The story you opened contains a real data table (the IMF indicators). The newspaper story page doesn't recognise tables, so it prints them as one long line of `|` characters, and its two-column layout would squeeze a table even when it's recognised.

## What changes
- Tables in a story show as proper tables on the newspaper story page.
- Each table spans the full page width across both text columns, in the newspaper's thin-rule style, and scrolls sideways on narrow screens instead of breaking the layout.
- The text around the table stays in two columns.

## Technical details
- `src/pages/BroadsheetStoryPage.tsx`: add `remarkPlugins={[remarkGfm]}` (already used by ArticlePage) and render `table` wrapped in a `div` with `overflow-x-auto` and `[column-span:all]`.
- `src/index.css`: `.broadsheet-columns table` styles (hairline borders, serif figures, small type, right-aligned numbers).
- Check in the browser on this story: a `table` element renders with rows and the page has no sideways overflow.
