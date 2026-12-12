# Fix the homepage "Something went wrong" screen

## What is happening
The preview's own log shows the homepage crashing in the blocks I restyled last (Business Index, directory box, Public Integrity card, the lower banner and The Hubs). Each one reports that it can't find the page's link system or its data loader. The code itself is fine: a fresh copy of the homepage opened in my test browser loads with no error. The preview server is handing out a mixed set of its building blocks, old and new together, after the last round of changes, and reloading the page doesn't clear that mix.

## Steps
1. Restart the preview server and clear its stored copy of the app's building blocks, so every visitor gets one matching set.
2. Open the homepage in the test browser at your screen size (1055 wide) and at phone size, and scroll to the footer. Confirm there's no error screen, and that Business Index, The Hubs and the Public Integrity card all show.
3. If the error comes back after the restart, undo last turn's styling changes one block at a time until the page loads, then put back the newspaper styling in a way that avoids the crash.

## Technical details
- Dev log: `useQueryClient` throws "No QueryClient" in `CpiHomeCard`/`LeaderboardAdSlot`, and `LinkWithRef` throws outside a router in `DirectoryPreview`/`DirectoryCtaBanner`/`HubTripleRow`. Both providers wrap `App`, so this is the classic duplicate-module case: the Vite deps chunk (`@oj-deps/dist-*.mjs`) was re-optimised and the client holds two copies of react-router-dom / react-query.
- Fix: restart the dev server via the dev-server-restart skill, clearing the optimised-deps cache. No source change is expected.
- Verify with Playwright: listen for `pageerror`, assert that "Something went wrong" has a count of 0, and assert that `get_by_text("Business Index")` is visible.
