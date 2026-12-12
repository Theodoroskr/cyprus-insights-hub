# Header links everywhere + Greek on the Cyprus edition

## 1. Same link bar on every page
The bar with **Marketplace · Advertise / Media Kit · Submit Press Release · Contact** today shows only on the Cyprus front page. Show it in the shared header so it appears on Greece, International and all inside pages (hubs, Academy, articles, directory), on desktop and phone. Not on admin/editorial/dashboard screens.

## 2. Cyprus edition follows the Greek/English switch
When a reader chooses Ελληνικά on the Cyprus edition, the front page (lead story, columns, What's News, Most Read, briefs, ticker, section headlines) shows the Greek headline and summary, and every story link opens the article in Greek. Stories without a Greek version stay in English. Choosing English switches everything back. The choice stays when moving between pages.

## Checks
- Browser: link bar present on /, /greece, /intl, /compliance, /academy, an article, at 1280 and 393.
- Browser: on / switch to Ελληνικά → headlines Greek, clicking a story opens it in Greek; switch back → English.
- Small test for the "Greek title if available, else English" rule.

## Technical details
- Move `UtilityBar` from `Index.tsx` into `TopNavigation` (and `HubNavigation`), hidden on the routes `NewsprintSite` excludes; remove the duplicate from `Index.tsx`.
- Add `title_el`, `summary_el` to `COLUMNS` in `useBlendedNews`; in `BroadsheetPage`/`BroadsheetExtras` pick text via `useSiteLang()` and append `?lang=el` to `articlePath` links when Greek.
- Add `src/AGENTS.md` rule: utility bar lives in the shared header.
