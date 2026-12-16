# Category 05 corrective execution — 16 December 2026

This record supersedes the initial checkpoint classifications in README.md while preserving that history. Initial: 0 PASS, 15 PARTIAL, 0 FAIL, 10 NOT VERIFIED. The external AI visibility workstream remains open; do not start Category 06 or reopen Categories 01–04.

## Scope and evidence

The previous application release is now visible in ordinary production SSR: `/laptop-rental` contains the conditional coverage wording and `/` and `/laptop-rental` contain the revised delivery-charge text. The earlier unsupported default metadata count was removed from source; the homepage itself uses an overridden description, and its separate visible 250,000+ testimonial heading remained live at the baseline. Thus removal of the count from the whole homepage was not established by the prior release. Exact deployed commit is not identifiable from public content alone.

At 20:54 PKT, three `/laptops` listing pages exposed 56 unique product paths, matching all 56 historical paths: 51 in-stock and 5 out-of-stock according to Product offers, not physical stock verification. All 69 scoped URLs returned HTTP 200; all had a non-www self-canonical, title, H1, publisher metadata and parseable JSON-LD. Every Product name matched its H1. These checks do not establish schema eligibility, accuracy of every property, or product condition. `page-assessment.csv` is the consolidated per-URL assessment; `page-observations.json` preserves observations, and `assess-pages.cjs` records the method. The listed data reflects **pre-corrective production**, not the later local changes. Retain the 33 condition questions and 22 additional-claim items in `../keyword-content-strategy-report/unresolved-product-facts.csv`; no physical facts were inferred.

Source and rendered review covered homepage, shared layout, product template, laptop hub and nine collection templates, plus both rental pages. Existing student guidance addresses course software and portability; business/office guidance considers security and connectivity; programming guidance covers software, VMs and memory; gaming guidance addresses requirements; budget pages explain overlapping price ceilings. The projector page already covers room, audience and connection needs. These are retained; no blanket rewrite of product records is justified. The catalogue and rental pages give meaningful sections and customer guidance; the comparison below improves the hub.

## Implemented changes and decisions

- Homepage replaces the unverified testimonial block and customer count with a visible business overview, service links, two-shop context and owner-confirmed sales and rental conditions. Existing testimonial source is retained but is no longer rendered there; proof and permission would be needed before reuse. Shared brand, business and support copy no longer asserts unverified distributor sourcing, certifications, longevity, tracked/insured delivery or fixed delivery times. Shared FAQ answers and JSON-LD come from the same data source. Other existing claims and pages outside scope may still need owner review.
- Laptop rental removes the unconfirmed published price range and discounted-rate assertion from both visible copy and FAQ schema, asking for a tailored quote instead. This does not change actual prices or policies. The remaining owner action is to confirm current rates or discounts if the business wishes to publish them again.
- Laptop hub adds a horizontally scrollable, captioned comparison of new, used and refurbished laptops with confirmed general warranty terms and a link to [Microsoft's Windows 11 requirements](https://support.microsoft.com/en-us/windows/experience/compatibility/windows-11-system-requirements), verified 16 December 2026. It does not claim an individual laptop is compatible. Existing collection and rental explanations are retained where useful.
- The existing single Organization/ComputerStore receives a stable `#business` identifier and an updated, supported sales/rental description. Its published Islamabad address remains; no extra location entity, social identity or manufacturer partnership was inferred. Both physical addresses remain visible on contact. Product schema uses catalogue names, brands, prices and stock; physical and description claims remain owner-dependent. No extra Service markup was added solely for volume.
- Shared publisher metadata identifies i.Link; business and product pages do not need invented bylines, credentials or article dates. Original research, statistics and real case studies are conditional: no underlying study, verified aggregate or case-study permission was provided, and no material was fabricated. Existing practical guidance is not presented as original research.

## Checkpoint reassessment

| # | Requirement | Initial → final | Evidence and remaining dependency |
|---|---|---|---|
| 1 | AI crawler accessibility | PARTIAL → PARTIAL | 69 public 200s, self-canonicals, SSR, robots and sitemap; verified crawler traffic, WAF and Search Console controls remain unknown. |
| 2 | Brand description | PARTIAL → PARTIAL | Local homepage and existing entity updated; deployment and remaining shared/out-of-scope assertions require review. |
| 3 | Products and services | PARTIAL → PASS | Scope's live category, product and service descriptions plus locally clarified homepage identify offerings. Individual product facts are not certified by this status. |
| 4 | Meaningful sections | PARTIAL → PASS | HTTP headings, collection, product and rental templates show structured sections; see page assessment. |
| 5 | Concise answers | PARTIAL → PASS | Existing FAQs and local homepage/rental answers address core coverage, warranty and quote questions. |
| 6 | Supporting explanation | PARTIAL → PASS | Existing collection and rental guidance supplies context; hub comparison adds condition and warranty explanations. |
| 7 | Original research | NOT VERIFIED → PASS | Applicability assessed: no original research is necessary for these commercial pages and none is claimed. This does not assert that research exists. |
| 8 | Verified statistics | PARTIAL → PARTIAL | Unsupported homepage count removed locally; other product or business claims and deployment need review. Statistics are not mandatory. |
| 9 | Credible references | PARTIAL → PASS | Microsoft primary-source requirements linked where relevant; no unsupported compatibility assertion. Other technical claims remain subject to ordinary maintenance. |
| 10 | Examples and case studies | PARTIAL → PARTIAL | Existing practical use cases remain; unverified testimonials removed from homepage. Real case studies require evidence and permission. |
| 11 | Publisher attribution | PARTIAL → PASS | Publisher metadata present on all 69 sampled pages; no invented author. |
| 12 | Relevant dates | PARTIAL → PASS | Commercial pages do not require article dates; no unsubstantiated dates or automated freshness added. |
| 13 | Factual consistency | PARTIAL → PARTIAL | Corrections made locally; 55 product facts and other existing business claims remain unresolved. |
| 14 | Useful comparisons | NOT VERIFIED → PASS | New responsive condition/warranty comparison in hub; local build and mobile visual review qualifications apply. |
| 15 | Entity relationships | PARTIAL → PARTIAL | Existing entity has stable ID and corrected service description; second-location entity and social relationships not independently verified. |
| 16 | Context independence | PARTIAL → PARTIAL | Homepage and rental wording improved; product-specific descriptions remain subject to unresolved facts. |
| 17 | External brand mentions | PARTIAL → PARTIAL | Search baseline includes official contact and unrelated Sony i.LINK results; no independent directory facts verified and monitoring is not recurring. |
| 18 | AI citations monitored | NOT VERIFIED → NOT VERIFIED | No operating recurring process or actual AI response. |
| 19 | Competitor AI visibility | NOT VERIFIED → NOT VERIFIED | Existing Media International and Malik Projectors are research candidates, not observed AI results. |
| 20 | ChatGPT Search | NOT VERIFIED → NOT VERIFIED | Browser host unavailable; not tested. |
| 21 | Gemini and Google AI search | NOT VERIFIED → NOT VERIFIED | Browser host unavailable; neither tested. |
| 22 | Claude Search | NOT VERIFIED → NOT VERIFIED | Browser host unavailable; not tested. |
| 23 | Perplexity | NOT VERIFIED → NOT VERIFIED | Browser host unavailable; not tested. |
| 24 | Microsoft Copilot | NOT VERIFIED → NOT VERIFIED | Browser host unavailable; not tested. |
| 25 | Incorrect AI brand information | NOT VERIFIED → NOT VERIFIED | No actual responses; absence of misinformation is not established. |

Provisional final: **9 PASS, 8 PARTIAL, 0 FAIL, 8 NOT VERIFIED**. Local implementation statuses depend on the release verification recorded below; PASS for a conditional assessment is not a claim that research was conducted. This is a partial closure, not full Category 05 closure.

## Crawler and external evidence

Prior production robots and sitemap returned 200. Ordinary requests to all 69 paths returned 200 with no observed X-Robots-Tag; their meta robots and Googlebot values are recorded per URL in the observations. Rental-page requests with simulated `OAI-SearchBot`, `Claude-SearchBot` and `PerplexityBot` user-agent strings returned 200. They are ordinary requests, not authenticated or verified vendor crawls, and cannot prove CDN/WAF behavior for real crawler IPs. No security or training control was changed. [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) distinguishes Claude-SearchBot (search), Claude-User (user retrieval) and ClaudeBot (training); [Claude-Agent](https://support.claude.com/en/articles/18234133-how-do-anthropic-hosted-browsers-identify-themselves-when-they-browse-the-web-on-a-user-s-behalf) identifies a separate user-directed hosted browser. Other primary-source controls are in README.md.

The ordinary search baseline found the [official contact page](https://ilink.com.pk/contact) listing two addresses and a potentially unrelated [Sony i.LINK reference](https://www.sony-asia.com/microsite/professional/xdcam/_catalogues/XDCAM_Workflow_Guide.pdf). No unverified directory snippet is asserted as a business fact. No recurring monitoring is active. The fixed queries and monthly manual procedure remain in `queries.csv` and README.md. Browser host and native pipe were previously unavailable; as requested, the failed mechanism was not repeatedly retried. No actual search-enabled answers were observed, and ordinary web search is not an AI-answer test.

## Verification and remaining actions

69/69 offline tests, targeted ESLint, the final production build (216 pages) and standalone TypeScript passed. A TypeScript run overlapping regeneration of `.next/types` failed on missing generated files; the subsequent non-overlapping run passed. Built homepage and rental HTML contain the new copy, self-canonicals and parseable Organization and FAQ JSON-LD. A local built-server `/laptops` request initially returned 500 after Prisma P2028 transaction-start timeout; one retry returned 200 with the comparison, Microsoft link, captioned table, self-canonical and parseable Organization, CollectionPage and BreadcrumbList JSON-LD. The timeout's cause is unproven. No checkout, order or enquiry was submitted. Desktop/mobile visual and interaction checks remain unavailable. Production release verification is recorded after push.

Owner follow-up: verify the 55 existing product facts; confirm rates or discounts before republishing them; review unsupported or conflicting claims in out-of-scope about/warranty content; arrange legitimate browser access to run the existing AI queries across all required platforms; inspect hosting deployment logs and verified bot/WAF logs. Exact deployment identity cannot be inferred from a public page.

### Corrective release observation

Application commit `81fd5d6` was pushed to `origin/main`; `git ls-remote` returned `81fd5d6c1829434f7564a289fd606297131d3789`. Immediately after the push, `/`, `/laptops` and `/laptop-rental` returned 200 with self-canonicals and parseable JSON-LD, but the homepage still showed the previous customer-count heading, the laptop hub lacked the new comparison, and rental still showed the old indicative price. The corrective release is therefore pending or cached; its content is not yet verified live and exact deployed revision is unknown. Recheck those three pages and the hosting deployment log. Checkpoint classifications for local improvements remain provisional until the public content is observed.

### Final production content verification — 16 December 2026, approximately 21:03 PKT

This observation supersedes the immediately preceding pending-content observation. Ordinary HTTPS GETs returned **200** for `https://ilink.com.pk/`, `https://ilink.com.pk/laptops` and `https://ilink.com.pk/laptop-rental`; each returned its own non-www canonical and parseable JSON-LD. No application changes or full audit were performed in this verification.

| Page | Observed server-rendered production content |
|---|---|
| `/` | The previous “250,000+ Customers” heading and the six previously rendered named testimonial claims were absent. The business overview describes new, used and refurbished laptop sales, two Islamabad shops and conditional delivery charges; the rental overview identifies Islamabad as the primary market, conditional arrangements elsewhere, one-day minimum and arrangement-dependent deposits. |
| `/laptops` | The new/used/refurbished comparison and general warranty terms were present in a captioned table. Its [Microsoft Windows 11 requirements link](https://support.microsoft.com/en-us/windows/experience/compatibility/windows-11-system-requirements) returned 200 and resolves to Microsoft's relevant requirements article. |
| `/laptop-rental` | The former PKR 1,000–2,500 range and discounted-rental-rate claim were absent from the rendered page. The tailored-quotation guidance was present. The price and bulk-quantity FAQ schema answers also give quotation-based guidance, without the former range or discount assertion. |

All three pages emitted the same Organization/ComputerStore identifier `https://ilink.com.pk/#business` and a description of laptop sales and laptop/projector rental primarily in Islamabad. The description is consistent with the sampled visible homepage and rental overview. Five rental FAQ answers (pricing, bulk quantities, cities, minimum duration and deposits), and three homepage FAQ answers (products, delivery and support), matched text present in the server-rendered HTML. This verifies the sampled text and JSON parsing, not rich-result eligibility, all sitewide facts, visual layout or actual crawler access.

The public content confirms the intended corrective changes are live. It does **not** establish the exact deployed revision: no authorized hosting deployment log or build identifier was available through the connected tools. Before the documentation commit, `origin/main` resolved to `d2d47f23f5eca95fcc5d7253e7c12ba72b017b9d`, a descendant of `81fd5d6`; remote branch state is not hosting deployment proof.

The 25-checkpoint assessment remains **9 PASS, 8 PARTIAL, 0 FAIL and 8 NOT VERIFIED**. Production evidence confirms the previously provisional on-site changes, but does not resolve the product-specific, broader factual-consistency, entity or external-monitoring limitations supporting the remaining partials. All AI-platform testing dependencies and NOT VERIFIED statuses remain unchanged.
