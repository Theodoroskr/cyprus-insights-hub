# Marketplace cart, registration and free press releases

## Visitor links
- Point **Marketplace**, **Advertise / Media Kit** and **Submit Press Release** in the homepage utility bar to `/marketplace`.
- Open the Marketplace on the relevant tab for advertising or the free press-release form.

## Shopping cart
- Replace immediate single-item checkout with a persistent cart: buyers can combine article packages and banner months, review or remove items, see the EUR total, then pay once in the existing embedded card checkout.
- Preserve the cart through sign-in or registration and return paid buyers to their dashboard.
- Keep server-side prices, mixed-order fulfilment, credit validity and banner inventory holds; one failed or repeated payment event must never duplicate credits or bookings.

## Buyer registration
- Use the existing email/password account flow with email confirmation and password reset.
- Collect company name, contact person and country, plus an optional VAT number, alongside email and password; store these on the buyer's existing profile.
- Keep each buyer's credits, articles, campaigns and billing private to that account.

## One free press release per company
- Add a clearly marked **Free press release** option, separate from paid sponsored-article packages.
- Enforce one free submission per buyer account and per normalized company identity across all editions; editors still approve, request changes, reject, schedule or publish it.
- Publish accepted releases through the existing **Press release** story path, not as paid **Sponsored Content**. Rejection consumes no paid credit and does not restore another free submission unless an editor explicitly reverses it.

## Checks
- Test cart totals, mixed orders, credit fulfilment, banner holds, the one-free-release limit and editorial permissions.
- Exercise all three homepage links, cart persistence, registration/sign-in return, free-release submission and mixed checkout in the running app on desktop and phone.
- Keep the existing payment test-mode banner; a real card purchase still requires the owner/test account flow.

## Technical details
- Add Marketplace order items and link credit lots, banner bookings and artwork to their item so mixed orders remain distinguishable.
- Extend `marketplace-checkout` to create one embedded session with server-validated line items; extend idempotent fulfilment for carts.
- Add a submission type to Marketplace articles and branch approved free releases into `cna_articles` with the required `Press release` label.
- Reuse the existing profile/authentication infrastructure; no new role system or separate buyer-password store.
