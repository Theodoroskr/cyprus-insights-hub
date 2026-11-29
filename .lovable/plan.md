# Tool & Academy callouts inside stories

## What visitors will see
On story pages, one small box appears after the story text (before "Featured companies" and "Read next"), only when the story is clearly related:

- **Tool box** — e.g. a story about loans, interest rates or bank lending shows "Check your funding readiness in 2 minutes — free tool"; late payments/invoices shows the Late Payment Impact tool; cash flow, costs, inflation or energy prices shows Cash Flow Runway.
- **Academy box** — e.g. AML, sanctions, MOKAS or money-laundering stories show "Free course: AML Compliance Basics · 7 lessons · ~48 min"; fraud/phishing/scams shows Digital Financial Literacy; borrowing/credit shows Credit & Responsible Borrowing; savings/investing/markets shows Savings & Investment Fundamentals.

At most one tool box and one Academy box per story, shown side by side on desktop and stacked on phones, with a small image, a one-line pitch and a button. English and Greek wording follows the page language. Stories with no clear match show nothing. Clicks are counted so you can see which boxes bring visitors.

## Technical details
- New `src/lib/storyCallouts.ts`: pure `pickCallouts({ title, tags, vertical, body })` with keyword rules (EN + EL), returns `{ tool?, programme? }` with priority ordering; whole-word matching to avoid false hits.
- New `src/components/article/StoryCallouts.tsx`, inserted in `ArticlePage.tsx` before `FeaturedCompaniesShare`. Links: `/sme/tools#<tool>` and `/financial-literacy/academy/<programme-slug>`, with `utm_source=story&utm_medium=callout`. Lesson/minute counts read from the existing Academy seed data.
- Click tracking via existing anonymous `cta_events` counts.
- Tests in `src/test/storyCallouts.test.ts`: one per rule (AML story → AML course, loan story → Funding Readiness, unrelated story → nothing, Greek keywords match).
- Record the rule in AGENTS.md (callouts chosen only by `storyCallouts.ts`).
