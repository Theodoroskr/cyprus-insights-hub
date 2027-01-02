# BusinessHub Jobs: build and test the Cyprus and Greece employer pilot

## Starting point

The second brief asks for an audit of an existing Jobs section. There is nothing to audit: this project has no Jobs pages, employer forms, vacancy records or Jobs admin tab, and no open draft contains one. This plan therefore builds Jobs from the first brief, then runs every check in the second.

Already in place and reused:

- sign-in and registration, the company directory, the Cyprus and Greece editions and their language settings
- Marketplace orders, card checkout and payment confirmation
- the Editorial dashboard and admin role
- a verified sending domain (bhubnetwork.com). Only account emails are set up today; Jobs emails are new.

## What you will get

**Public pages (hidden until you enable them)**

- Cyprus at `/jobs`, Greece at `/greece/jobs`, each with vacancy pages that have their own shareable address.
- A country switcher, search, and filters that stay in the link: location, category, experience, employment type and work arrangement.
- Featured jobs in their own labelled section, a filter drawer on phones, and an empty state that offers to reset filters or switch country.
- Cyprus follows its current language choice. Greece opens in Greek, with English available.
- Before launch, only admins and invited employers can open these pages. Everyone else gets "page not found".

**Employers: "My Jobs"**

- Post a job, save and resume drafts, preview, submit, answer requested changes, withdraw, copy to the other country, close early.
- Edits to a live job go to review while the approved version stays visible.
- Each job shows where it stands and who needs to act next.
- Views and Apply clicks are shown for the employer's own jobs. Apply clicks are labelled as outbound clicks, not applications.

**Editors: a Jobs tab in Editorial**

- A queue filtered by country, company, date and status.
- Request changes with a note, approve, publish, reject and close. Approve and publish stay separate steps.
- Create an employer, grant a free 30-day pilot listing for one country, and enter a vacancy on an employer's behalf.
- A switch per country for public launch, plus editable categories and locations.
- A full history of who changed what, when and why.
- The weekly Jobs Brief for each country, ready to copy. Nothing is sent automatically.
- Totals per country: active jobs, employers, views, Apply clicks, paid and repeat paid employers.

## Rules enforced on the server

- A job belongs to one country and never appears in the other country's results, blocks or brief.
- A credit is reserved once at submission, used once at publication, and released on rejection or withdrawal. Repeating an action changes nothing.
- A listing runs for 30 days from publication, or until an earlier deadline. Expired and closed jobs leave active results immediately, and Apply stops working.
- Closing or expiry overrides an edit that is still in review.
- Employers see only their own company's drafts, credits, orders and figures. The private contact email never reaches public pages.
- Test vacancies carry a permanent test mark and can never appear publicly, even after launch. This matters because the preview and the live site share one database.

## Build order

1. **Core flow:** employer, submission, review, publication, correct country, Apply click. Test it before continuing.
2. **Pilot tools:** granting listings, staff entry, requested changes, edits to live jobs, closing and expiry.
3. **Placement:** Latest Jobs block on both edition homepages and, where an editor chooses, beside articles; open jobs on company profiles; the weekly briefs.
4. **Emails:** submission received, changes requested, published, expiring soon and expired. Status always shows in My Jobs, whether or not an email arrives.
5. **Paid listings, switched off:** standard, featured and five-listing pack, set per country. With no price set they cannot be bought, and the free pilot works without them.
6. **Full walkthrough** from the second brief, with repairs and reruns.

## How it will be tested

One test employer per country, through the real screens:

- **Cyprus in English, Greece in Greek:** draft, preview, submit, changes requested, resubmit, approve, publish, edit while live.
- One vacancy closed early and the other past its deadline.
- Employer form and job search on a phone.
- Repeated clicks on submit, publish and reject, to confirm credits move once.
- One employer trying to open the other's drafts, orders and contact details.
- Signed-out visitors trying to reach hidden jobs.
- Existing Marketplace, directory and editorial flows still working.

This needs temporary test accounts, one with temporary admin access. I will remove the accounts' access and the test vacancies afterwards.

## Decisions I made

- **Public launch and paid products stay off.** You switch them on.
- **Who can edit:** the site has only an admin role today, so Jobs editors are admins.
- **Company access:** an employer can have several users, added by an admin during the pilot. Marketplace purchases today belong to one person's account; Jobs credits will belong to the company.
- **Navigation:** once a country is enabled, Jobs appears behind the Menu button and on that country's homepage, not in the already full top row.
- **Addresses:** links use bhubnetwork.com, because businesshub.cy currently forwards there.

## Known limits

- Search-engine files and link previews are produced when the site is published. A new job gets its own preview, and an expired one leaves the sitemap, at the next publish. The expired page itself immediately tells search engines not to list it.
- I can test checkout only in test mode. Real sales also need your prices and a working live payment account.

## What you will need to provide

- The first pilot employers: company, contact person and country.
- Prices, when you want paid listings.

## Technical details

**Tables** (row-level security on all; writes that change state go through functions)

```text
job_editions        cy | gr, public_enabled, latest_block_enabled
job_categories      slug, label_en, label_el, active, sort_order
job_locations       edition, slug, label_en, label_el, active
job_employers       name, directory_company_id, logo, is_test
job_employer_users  employer_id, user_id
job_postings        employer_id, edition, status, published fields,
                    pending_revision jsonb, credit_id, published_at,
                    expires_at, closed_at, featured, is_test
job_contacts        job_id, private email (employer and admin only)
job_credits         employer_id, edition, product, source, order_id,
                    quantity, expires_at
job_products        edition, kind, price_id, price_cents null, active
job_status_history  job_id, from, to, actor, reason, at
job_events          job_id, view | apply_click, hashed daily viewer
```

**State changes:** security-definer functions with row locks for submit, withdraw, review, publish, close and grant. They check the caller's company or admin role and the current status, so retries are safe. Available credits are derived from job states, not a separate counter.

**Public reads:** a public function returns only public fields and applies the edition switch, test mark, expiry and deadline at read time, so visibility never depends on a scheduled job. A daily job only records expiry and sends notices.

**Apply clicks:** an edge function checks that the job is still active, records the click using the existing hashed-visitor approach, and returns the employer's address.

**Payments:** a `jobs` item kind in `marketplace-checkout`, and a new branch in `mp_fulfill_order` and the refund handling in `payments-webhook`. Existing article and banner paths stay unchanged. The checkout function rejects products that are inactive or have no price.

**Validation:** salary range, deadline, HTTPS application address and remote eligibility are checked in the database and mirrored in `src/lib/jobs.ts`. Descriptions are stored as Markdown and rendered without raw HTML.

**Routes:** `/jobs`, `/jobs/:slug`, `/greece/jobs`, `/greece/jobs/:slug` (registered before `/greece/:section`, and added to the businesshub.gr route map), `/jobs/employer`, `/editorial?tab=jobs`.

**Search:** canonical address and `JobPosting` data on active pages only, `noindex` on hidden, closed and expired ones, and sitemap entries only for enabled editions.

**Tests:** credit reservation and release, edition isolation, expiry and deadline, revision precedence, validation and brief contents, plus browser walkthroughs.

## Not included

CV uploads, applicant tracking, candidate profiles, automatic social posting of jobs, and the scheduled-story timing fix from my last message.
