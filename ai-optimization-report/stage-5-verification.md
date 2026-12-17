# Category 06 Stage 5 — execution and verification

17 December 2026 (Pakistan). **Locally implemented; production not deployed or verified.** Existing uncommitted Batch A and unrelated owner files were retained. Direct production HTTPS and configured database TCP are unavailable in this execution; exact origin deployment, inventory, WAF logs and analytics are unknown. No completion or ranking, referral or sales gain is claimed.

## Changes and evidence

1. **Condition mapper, prior Batch A preserved:** `frontend/src/lib/product-condition.ts` and scoped `frontend/src/app/(storefront)/product/[slug]/page.tsx`, `frontend/src/app/(storefront)/laptops/page.tsx`: exact trimmed case-insensitive new/used/refurbished map to Schema.org NewCondition/UsedCondition/RefurbishedCondition; substring `renewed`, missing, unsupported and conflicting condition signals are omitted. Exact tags are editorial labels, not proof of physical condition. Inherited 33 owner condition reviews and 22 description claims remain; no stock/records changed. Brand and shop category templates outside authorized scope retain previous behavior and need separate approval to modify.
2. **Description parity:** `frontend/src/lib/product-description-text.ts` now returns sanitized HTML and plain text from the same DOMPurify-sanitized DOM; existing `productDescriptionText` retains metadata behavior. Product page uses the same sanitized HTML for visible description and text for JSON-LD, omitting empty descriptions. Before: JSON-LD held original raw description while visible HTML was sanitized. Synthetic `<p>16 GB RAM</p><script>Lifetime warranty included</script>` placed the removed text in JSON-LD; now both omit it. This is fixture evidence, not a verified real product or actual commercial claim. Six protected owner-review metadata exceptions retain their existing behavior; no database records or specifications changed. No claim of formal Google rich-result validation.
3. **Crawler policy:** `frontend/src/app/robots.ts` retains existing wildcard allow `/`, disallow `/wishlist` and non-staging sitemap, adding a separate grouped `GPTBot` and `ClaudeBot` disallow `/`. There are no explicit blanket allows overriding private paths. Authentication, account, administrative and API protections are unchanged; robots is not security. Search and user retrieval inherit the previous wildcard; real network access and vendor compliance are unverified. Blocking these agents is a preference signal, not a guarantee against training from other sources. Google-Extended has no explicit rule before or after, and continues under the existing wildcard. No shared `__usage_ai-training` group was added because Google's planned 2027 interpretation would effectively disallow Google-Extended absent an explicit exception, contrary to the instruction to leave it unchanged. Microsoft's independent shared-token training preference is therefore not implemented; its announced recognition begins 1 February 2027. Owner-approved anti-training intent is only partially expressible while preserving Google-Extended unchanged. See [Microsoft](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) and [Google](https://developers.google.com/search/blog/2026/10/ai-training-control).

## Crawler matrix: source policy, not a live crawler test

| Identifier | Official function / robots behavior | Before local → after local |
|---|---|---|
| OAI-SearchBot | OpenAI search; robots honored | wildcard public allow/wishlist disallow → unchanged |
| GPTBot | OpenAI training; robots supported | wildcard → disallow all |
| ChatGPT-User | user-directed; OpenAI says robots may not apply | wildcard → unchanged; access unproven |
| Claude-SearchBot | search; Anthropic says its bots honor robots | wildcard → unchanged |
| ClaudeBot | model training; Anthropic robots honored | wildcard → disallow all |
| Claude-User | user-directed; Anthropic documents robots preferences | wildcard → unchanged |
| PerplexityBot | search, not foundation training; documented robots control | wildcard → unchanged |
| Perplexity-User | user-directed; provider says generally ignores robots | wildcard → unchanged; access unproven |
| Googlebot | Google Search crawler; robots supported | wildcard → unchanged |
| Google-Extended | product token, not crawler; specific training and non-Search grounding | wildcard → unchanged |
| Bingbot | Bing Search/Copilot search indexing; robots supported | wildcard → unchanged; separate training/grounding controls not changed |

[OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler), [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers), [Google-Extended](https://developers.google.com/crawling/docs/google-extended), [Google Search AI controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls), [Microsoft](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/). No simulated user agent is proof of an authentic request.

### Google-Extended decision

Google-Extended controls certain foundation-model training and non-Search grounding, including relevant Gemini uses; it is not Googlebot and does not determine ordinary Search inclusion or ranking. Search generative AI grounding is separately managed through Search Console; indexing and snippet controls also remain separate. Allowing keeps non-Search grounding eligibility but permits covered training; disallowing signals restrictions on covered training and non-Search grounding, potentially reducing non-Search discovery while not itself blocking ordinary Google Search. Neither setting guarantees a result. **Recommendation:** owner must explicitly choose which objective prevails; if training restriction outweighs Gemini grounding exposure, disallow Google-Extended in a separately approved change; if non-Search grounding is more important, retain it and accept the covered training implications. No change made here.

## llms.txt and production evidence

Local creation is blocked because `/llms.txt` could not be checked for status, final URL, content type or content. Direct curl to that path failed to connect (exit 7); web retrieval returned an internal error for `/robots.txt`, `/llms.txt`, `/llms-full.txt` and sitemap, with no HTTP status. Do not infer 404 or absence. Draft remains in `corrective-execution.md`; production canonical links have not been verified. No `llms.txt` or `llms-full.txt` was created. llms-full checkpoint remains NOT APPLICABLE: no documentation corpus. Optional conventions do not guarantee AI citations or discovery.

A web text extractor returned homepage, student and both rental pages with updated delivery wording; student text reported 48 active **filtered student** listings. The other hub/collection results were marked 4 weeks to 2 months old and include earlier delivery copy. These are extracted/cached text, not captured current raw HTML, HTTP status, headers, redirects, indexability, canonical or deployed commit. They do not prove a present mismatch; current response comparison needed. The prior Category 05 crawl observed 56 products (51 in stock, 5 out of stock) and 69 URLs, but current total and new/deleted/redirected listings remain unverified. `url-coverage-matrix.csv` retains all historical rows and marks Stage 5 evidence without asserting a current census.

## Database diagnostic

Configured DATABASE_URL parses as PostgreSQL with a Neon host; hostname resolves via DNS. A minimal read-only TCP connection attempt returned **EACCES before connection/authentication**, so it is not evidence of invalid credentials or a database authentication failure. The denial is local network/process/sandbox policy or another OS/network restriction; evidence does not distinguish these. No credentials or host were printed. No firewall, credentials, DB records, schema or architecture changed. Database-dependent Next build requires access to the configured database during page-data collection. On an appropriately authorized normal network, preserve the existing environment and TLS validation, run `cd frontend` then `npm.cmd run build`, inspect the result without printing `.env` or connection strings; run no migrations. If still denied, ask the network/hosting administrator to investigate outbound TCP access to the configured DB port and provider access policy. Do not bypass security or fabricate data.

## Analytics and hosting

No actual analytics property, AI referral events, WAF configuration or verified crawler log was accessible. Existing local search found no standard analytics tag but cannot exclude server/CDN injection or a different integration. Owner should open the existing analytics traffic acquisition report, select a date range and session source/medium, filter observed ChatGPT, Perplexity, Claude, Gemini and Copilot source values where present, add landing page, engagement and available conversion events, and export aggregated rows. Record the property, date, consent and attribution settings; stripped referrers, apps, direct traffic and search channels are not deterministically attributable. Do not classify direct as AI; no traffic counts are claimed. If instrumentation is absent, propose it separately for approval. For WAF, export redacted timestamp, public URL, verified vendor IP/source, status, challenge and rate limit action and compare vendor verification guidance; retain all protections. These are final verification blockers, not proof of a block.

## Checkpoint assessment

Each previous status is Stage 4; production and external evidence are unavailable except the historical/text extraction observations described above. Owner actions requiring access are read-only unless separately authorized. High business importance denotes significant uncertainty or product risk, not proof of production failure.

| # | Checkpoint | Previous → updated | Local evidence / production and remaining issue | Owner action / external dependency / importance |
|---|---|---|---|---|
| 1 | Search crawler policies | PARTIAL → PARTIAL | wildcard unchanged and generated rules tested; live robots and actual crawler behavior unknown | capture current robots and verified logs; hosting; high |
| 2 | Training crawler policies separately | PARTIAL → PARTIAL | GPTBot/ClaudeBot local disallow; Google combined control and Microsoft future token unresolved; no deployment | decide Google tradeoff, verify live; hosting/provider; high |
| 3 | Aligned with owner preferences | NOT VERIFIED → NOT VERIFIED | owner choices implemented partially; combined controls undecided and current live unknown | decide Google/Microsoft and provide live evidence; high |
| 4 | Public without unnecessary authentication | PARTIAL → PARTIAL | scoped proxy and historic 200s; edge/current complete access unknown | provide current anonymous responses; hosting; high |
| 5 | Readable information | PARTIAL → PARTIAL | shared sanitized product text locally; actual current catalogue and SSR not fully verified | provide inventory and live raw HTML; high |
| 6 | AI-readable architecture | PARTIAL → PARTIAL | existing templates and historical canonicals; full current links/headings unknown | reconcile scope and inspect live; high |
| 7 | Accurate structured data | PARTIAL → PARTIAL | scoped condition and description fixtures; current real facts/validator/live deployment unverified | confirm condition facts and validate live output; high |
| 8 | Brand/entity consistency | PARTIAL → PARTIAL | existing shared entity; two-location relationship and current claims unknown | confirm business identity/locations; high |
| 9 | Clear website purpose | PARTIAL → PARTIAL | current-ish extraction shows services; all current claims unverified | review actual service copy; medium |
| 10 | Optional llms.txt created | NOT VERIFIED → NOT VERIFIED | draft only, live endpoint inaccessible | provide HTTP response and decide conditional publication; low |
| 11 | llms description | NOT VERIFIED → NOT VERIFIED | draft exists, no live file inspected | review content after live check; low |
| 12 | llms public URLs | NOT VERIFIED → NOT VERIFIED | draft links not live-canonical checked | provide current canonical responses; low |
| 13 | llms links verified | NOT VERIFIED → NOT VERIFIED | endpoint and links unavailable | provide public HTTP access; low |
| 14 | llms maintenance | NOT VERIFIED → NOT VERIFIED | no live mechanism confirmed; draft is stable-link static proposal | decide after file verification; low |
| 15 | llms-full suitability | NOT APPLICABLE → NOT APPLICABLE | store, no maintained documentation corpus | no action; low |
| 16 | Confidential information in AI-readable files | NOT VERIFIED → NOT VERIFIED | proposed draft has no private paths; deployed files not inspected | redacted public file review; hosting; high |
| 17 | Authentic crawler / firewall | NOT VERIFIED → NOT VERIFIED | generated policy is not authenticated access; logs unavailable | provide verified IP/status/challenge logs and effective WAF rules; high |
| 18 | AI referral monitoring | NOT VERIFIED → NOT VERIFIED | no actual property or traffic observed | aggregate source/medium report and tag inventory; analytics owner; medium |

Totals **0 PASS, 8 PARTIAL, 0 FAIL, 9 NOT VERIFIED, 1 NOT APPLICABLE**. No production-dependent status upgraded on local tests.

## Owner actions, blockers and release

- **Blocks llms implementation:** trusted direct HTTP response including redirect, final URL, content type and body for existing `/llms.txt`, plus current canonical/URL checks.
- **Blocks complete production build:** authorized connectivity from a normal environment to the configured database; use the safe procedure above. No automatic elevation requested.
- **Blocks final production verification:** deployed revision and headers/HTML across current catalogue including out-of-stock, authenticated vendor bot logs, WAF rules, real analytics reports, owner-confirmed product conditions and remaining business facts. Secure read-only exports are sufficient; do not share credentials/customer records.
- **Owner decision required for further policy changes:** Google-Extended combined training/grounding tradeoff and future Microsoft shared training preference interaction. GPTBot/ClaudeBot local block is implemented per current authorization.
- **Repository/deployment:** no commit, push, deployment, WAF change, analytics change, canonical change, order or enquiry. Separate approval remains required after a successful build and review. Git already contained uncommitted Batch A and unrelated untracked reports/scripts; no unrelated files removed. Exact final test results below.

## Final local verification

- `node --test scripts/test-*.cjs`: **76/76 passed after final code change**. Includes generated Next robots serialization and an equivalent group/longest-path matching test, representative wildcard and training-agent routes, sitemap/staging behavior, actual product/hub component JSON-LD fixtures, sanitizer content/unsafe markup/empty/entity cases, and prior metadata, rental-link, product route and protected-route regressions. The independent parser is intentionally scoped to these simple literal prefix rules, not a full universal robots implementation. React emitted test-fixture key warnings; no failures.
- `node node_modules/eslint/bin/eslint.js ...` for the five changed frontend files: passed. `node node_modules/typescript/bin/tsc --noEmit --incremental false`: passed after final code change. `git diff --check`: passed with a line-ending advisory.
- `npm.cmd run build`: first attempt exposed a TypeScript `Node.innerHTML` type error; fixed. Final rerun **compiled successfully and passed Next TypeScript**, then failed in page-data collection for `/blog/[slug]` with Prisma `EACCES` accessing the configured database. The full build did not complete and is not a pass. DNS succeeded and a read-only TCP attempt independently returned EACCES before authentication. No bypass, credential/config change or migration.
- JSON-LD was parsed and compared with fixture-rendered visible descriptions and offer values; this is not a Schema.org or Google rich-result service validation. Live browser/production checks were unavailable and fixture output is not production proof. No quotation, checkout or payment was submitted.

**Deployment readiness:** local changes are reviewable but a complete build, owner condition data and live verification remain outstanding. Do not commit, push or deploy without the separate authorizations requested by the owner.
