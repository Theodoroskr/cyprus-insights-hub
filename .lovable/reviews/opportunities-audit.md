# Opportunities audit (13 Dec 2026)

| Feature | Existing route / code | Data source | Status | Needed |
|---|---|---|---|---|
| Cyprus funding catalogue | `/funding`, `/funding/:slug` (`FundingPage`, `FundingCallPage`) | `funding_calls` — 592 verified; 3-row public preview, full list after sign-in | Working | Cross-border flag, Intl placement, tender type |
| EU Funding & Tenders | `ingest-funding` (SEDIA search API) | EU portal topics | Working (imports into `funding_calls`) | Show on `/intl` |
| Cyprus national schemes | `funding_sources` (HRDA, Labour, CAPO…) | Official pages | Several blocked or timing out → manual | Manual entry stays |
| Greece section | `/greece/funding` («Χρηματοδοτήσεις & Διαγωνισμοί») via `GreecePage` | — | Exists, no tabs/filters as requested | Open / closing soon / news tabs, shareable filters |
| Greek tenders (ΚΗΜΔΗΣ) | `ingest-gr-procurement`, `gr_procurement_notices` | KIMDIS open-data API, 17,141 notices, EN translation | Working | Link into Greece funding page, TED relation |
| ΕΣΠΑ | — | espa.gr | Missing | Verify feed/permission |
| Διαύγεια, OpenGov, ΦΕΚ | — | — | Missing from registry | Register (editorial use) |
| TED | — | TED API v3 (public) | Missing | New importer |
| Dubai eSupply | — | esupply.dubai.gov.ae | Missing; no public API known | Manual entry only |
| World Bank, EBRD ECEPP | — | — | Missing | Register for editorial use |
| EUR-Lex | `content_sources` + `ingest-compliance` (Cellar) | Official | Working | — |
| Regulatory updates | `/compliance/regulatory-updates` | `compliance_items`, editor publish | Working | Consultation / publication / effective dates |
| International edition | `/intl` | `cna_articles` + blocks | Working | «Cross-Border Opportunities» block |
| Facebook / LinkedIn / X posting | `post-to-facebook`, `post-to-linkedin`, `post-linkedin-briefs`, `post-to-x` | Connectors | Working (Cyprus/BHub accounts) | Opportunity drafts; Greece LinkedIn page unverified |
| WhatsApp Channels | share links only (`socialLinks.ts`) | — | Missing (no posting API for Channels) | Export copy only |
| Instagram | — | — | Missing | Carousel draft + export |
| Weekly newsletter | Editorial "Newsletter" tab, `send-digest` | `newsletter_subscribers` (separate from digest recipients) | Configured, no email sending | Opportunities section |
| Canonical domain | `SITE_HOST` = bhubnetwork.com; Greece canonicals on .gr only when `GR_DOMAIN_LIVE` | — | Working | Use for share links |
