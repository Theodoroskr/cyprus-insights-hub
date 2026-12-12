# Market prices strip only on the three front pages

## Why /compliance still has it
The blue strip of market prices is a separate, older price bar. It is still built into the frame of every hub front page (ComplianceHub, FinTechHub, RegTechHub, TourismHub, EnergyHub) and the company profile page. The Cyprus, Greece and International front pages use the newer newspaper markets line under the nameplate instead.

## Change
- Remove the old blue price bar from the hub front pages and from company profile pages.
- Keep the markets line on the three front pages only (Cyprus, Greece, International), as it is now.
- The thin "Latest news" headline strip on inside pages stays. It shows headlines, not prices.

## Technical details
- `src/layouts/HubLayout.tsx`: drop `<BusinessTicker />` and its import.
- `src/pages/ProfilePage.tsx`: drop `<BusinessTicker />` and its import.
- Update the `src/AGENTS.md` hub-layout rule, which lists "ticker" first, and any hub layout test that expects it. Add a test that only the edition front pages render the markets line.
- Check `/compliance`, `/fintech` and one profile page in the browser: no price bar. Check `/`, `/greece` and `/intl`: the markets line is still there.
