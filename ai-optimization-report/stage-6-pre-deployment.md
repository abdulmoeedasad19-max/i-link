# Category 06 — Stage 6 final pre-deployment verification

17 December 2026 (Pakistan). **Deployment readiness: READY for owner review and separately authorized release.** This report supersedes conflicting earlier pending-owner-decision statements. Changes are local and uncommitted; no push, deployment, database mutation, WAF or analytics modification occurred. The owner explicitly approved Google-Extended access as a covered training exception for non-Search grounding.

## Implementation and generated policy

Stage 4 condition helper and its product/hub integrations remain, as do Stage 5 shared sanitized description and GPTBot/ClaudeBot rules. Stage 6 adds a `Google-Extended` group in `frontend/src/app/robots.ts` with `Allow: /` and the existing `Disallow: /wishlist` copied explicitly. `scripts/test-aio-stage5.cjs` tests group matching, `/wishlist` descendants and existing paths. No other application change, data change or security bypass was made. `frontend/node_modules/next/dist/build/webpack/loaders/metadata/resolve-route-data` serialized the exact production-mode robots output below:

```text
User-Agent: *
Allow: /
Disallow: /wishlist

User-Agent: Google-Extended
Allow: /
Disallow: /wishlist

User-Agent: GPTBot
User-Agent: ClaudeBot
Disallow: /

Sitemap: https://ilink.com.pk/sitemap.xml
```

The wildcard governs search bots and user agents without a more specific group; GPTBot and ClaudeBot are denied all paths, including wishlist. Explicit Google-Extended retains the wildcard's wishlist restriction. This is a crawler instruction, not authentication, a guarantee of crawler access or a security boundary. Existing proxy/authentication protects account, checkout and administration. No raw private URLs or bypasses were added.

## Provider controls and shared training token

| Identifier | Official use / rules | Local final policy |
|---|---|---|
| OAI-SearchBot | OpenAI search; robots applies | wildcard public allow, wishlist disallow |
| ChatGPT-User | user-triggered; OpenAI says robots may not apply | wildcard signal, actual behavior/access not guaranteed |
| GPTBot | OpenAI model training; robots applies | disallow `/` |
| Claude-SearchBot | search; Anthropic says bots honor robots | wildcard |
| Claude-User | user-initiated; Anthropic documents robots controls | wildcard |
| ClaudeBot | potential training; robots honored | disallow `/` |
| PerplexityBot | search, not foundation training; documented robots control | wildcard |
| Perplexity-User | user retrieval; generally ignores robots | wildcard signal, actual access unverified |
| Googlebot | Search crawler; robots applies | wildcard |
| Google-Extended | standalone product token for some training/non-Search grounding, not crawler | explicitly allow `/`; preserve `/wishlist` disallow |
| Bingbot | Bing search/Copilot crawler; robots applies | wildcard |

Sources reviewed: [OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler), [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers), [Google-Extended](https://developers.google.com/crawling/docs/google-extended), [Google's shared token announcement](https://developers.google.com/search/blog/2026/10/ai-training-control), [Microsoft's publisher controls](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/). Google states its planned shared-token interpretation applies when Google-Extended is not explicitly specified; an explicit Google-Extended allowance is the intended exception. Microsoft's documented `__usage_ai-training` preference is **announced** to be honored beginning 1 February 2027, and Google plans support in early 2027. Owner instructed not to implement speculative rules based solely on future announcements, so the shared group is deferred, despite the documented compatibility of an explicit Google exception. Microsoft training is not yet restricted by this local policy. Reassess with current official documentation when support becomes active. Google-Extended includes covered model training as well as non-Search grounding; it is separate from Googlebot and Search generative AI controls. No guarantee of visibility or full training exclusion is implied.

## Structured data and local verification

`frontend/src/lib/product-condition.ts` uses exact case-normalized new, used and refurbished labels and omits missing, conflicting, unrelated or unsupported phrases. This is an editorial tag interpretation, not independent proof of physical condition; the owner still needs to verify actual inventory. `frontend/src/lib/product-description-text.ts` produces visible sanitized HTML and plain JSON-LD text from the same DOM; `frontend/src/app/(storefront)/product/[slug]/page.tsx` uses both. Fixture tests cover a synthetic sanitizer-removed statement, formatting, entities, empty values and unsafe markup; no real product was proven affected. Both scoped product and hub structured data use the same condition mapper. Existing owner-review metadata exceptions remain. JSON-LD parsed in component tests; no online rich-result or Schema.org service validation is claimed.

Fresh `node --test scripts/test-*.cjs` after the final Stage 6 change passed **77/77**, including condition, sanitized descriptions, generated robots rules, metadata, listing, rental-link and existing protected-route tests. Targeted ESLint and `tsc --noEmit --incremental false` passed. The fixture robots evaluator implements group selection and longest-prefix matching for the simple emitted rules; it is not a general external robots validator. Component SSR with synthetic records is local evidence, not current production behavior. No forms or transactions submitted.

## llms.txt and production

A fresh ordinary HTTPS request on 17 December returned `/llms.txt` **404**, final URL unchanged, `text/html; charset=utf-8`, with Next 404 title. No existing public llms content was served at that path. All 14 proposed public links returned 200 and non-www self-canonicals (homepage canonical without trailing slash is equivalent); owner-confirmed facts were used. The conditional implementation requirements were satisfied, so `frontend/public/llms.txt` now contains a concise static index with public links and owner-approved delivery, rental and general warranty terms. It includes no historical inventory count, individual products, private paths, credentials or customer data. The built local Next server returned **200 text/plain; charset=UTF-8** with the expected content. It is not deployed. Static hub links require review when routes or business terms change; automatic product-catalogue generation is unnecessary because products are not enumerated. `llms-full.txt` remains NOT APPLICABLE. No citation or ranking guarantee is claimed.

Fresh anonymous production GETs returned 200 for homepage, laptop hub, both rentals, all nine collections, `/business`, robots and sitemap. Production robots was still the old wildcard-only policy; local crawler changes are not deployed. Production sitemap returned 200 with 184 total URLs, not 184 laptops. Pagination `/laptops`, `?page=2`, and `?page=3` exposed 24, 24 and 8 unique product links; page 4 exposed none. All 56 discovered detail URLs returned 200, matched their non-www self-canonical, contained parseable Product JSON-LD and no observed noindex in captured meta/X-Robots-Tag; 51 Offers said InStock and 5 OutOfStock. These 56 paths exactly match the historical 56: zero new/missing. This is an independently observed public listing count, not a physical inventory audit or proof that the public catalogue equals all database records. Product response details are in `stage-6-production-observations.json`; `url-coverage-matrix.csv` records each result. Historical 69 scope now reconciles to 13 fixed URLs plus 56 products. Production exact deployed revision and authenticated crawler logs remain unknown. No live form submitted.
## Database and complete build

Stage 5 read-only diagnostic resolved the configured database hostname but TCP returned `EACCES` before connection or authentication. This shows a local network/process denial, not a proven bad password, Neon outage, firewall configuration or precise cause. The previous production build compiled and passed TypeScript before failing page-data collection. No network policy, database, credentials or TLS settings changed. The Stage 6 full-build result is recorded below; a successful build requires completion, not compilation alone.

If an authorized normal-network run is needed, use working directory `D:\i link web\frontend`; install/use the repository's existing dependencies and its already configured environment, with legitimate read-only access to the intended configured database and normal TLS verification. Run `npm.cmd run build`. A successful exit code is 0 and Next completes page-data collection and static generation, returning its route output without build errors. Share only the final output and exit code after redacting database URLs, credentials and customer information; do not share `.env`. If it still fails, provide sanitized error code/stage to the hosting or network administrator. No migrations, database writes, firewall changes, fake data or error suppression. A complete successful build is a deployment prerequisite; optional llms and post-deployment crawler logs do not independently block local release readiness. The final build passed as documented below.

## Checkpoint reassessment

| # | Checkpoint | Previous → updated | Evidence, production state and remaining action |
|---|---|---|---|
| 1 | Search crawler policies reviewed | PARTIAL → PASS | Official purposes and local/live policies reviewed; authentic crawler access separately unverified under #17. |
| 2 | Training crawler policies reviewed separately | PARTIAL → PASS | Dedicated controls, Google exception and future shared-token timing reviewed; reassess future support. |
| 3 | Owner preference alignment | NOT VERIFIED → PARTIAL | Approved policy implemented locally; live robots still wildcard-only pending separately authorized deployment; verify genuine bots. |
| 4 | Public content without unnecessary authentication | PARTIAL → PASS | All 69 scoped public pages returned anonymous 200; does not test all regions or authenticated features. |
| 5 | Important information readable | PARTIAL → PARTIAL | Public pages return content and local SSR fixtures pass; independent physical specs/conditions remain for owner confirmation. |
| 6 | AI-readable architecture | PARTIAL → PARTIAL | Current public URLs/canonicals and local rules checked; full cross-page structured-data and accessibility review incomplete. |
| 7 | Accurate structured data | PARTIAL → PARTIAL | All 56 products emitted parseable Product JSON-LD; local description/condition fixtures pass; actual item facts and formal validation unverified. |
| 8 | Brand/entity consistency | PARTIAL → PARTIAL | Historical entity and current public links; owner must confirm location relationships and claims. |
| 9 | Clear purpose | PARTIAL → PARTIAL | Current homepage and services public; remaining business claims need owner review. |
| 10 | Optional llms.txt created | NOT VERIFIED → PARTIAL | Local file returns 200 text/plain; live endpoint remains 404 until separately authorized deployment. |
| 11 | llms description | NOT VERIFIED → PARTIAL | Owner-approved description implemented locally; live file not yet deployed. |
| 12 | llms important public URLs | NOT VERIFIED → PARTIAL | 14 local links checked 200/self-canonical in production; file itself not live. |
| 13 | llms links verified | NOT VERIFIED → PASS | All 14 proposed public links checked by anonymous HTTP and canonical response; repeat after future route changes. |
| 14 | llms automatic maintenance | NOT VERIFIED → NOT APPLICABLE | Static curated stable hub/service links contain no changing catalogue data; manual maintenance on route or factual changes is appropriate, automation unnecessary. |
| 15 | llms-full suitability | NOT APPLICABLE → NOT APPLICABLE | No suitable documentation corpus. |
| 16 | No confidential AI-readable-file exposure | NOT VERIFIED → NOT VERIFIED | New local file reviewed; complete deployed public-file/hosting security review not performed. |
| 17 | Authentic crawler / firewall | NOT VERIFIED → NOT VERIFIED | Live robots and ordinary requests do not prove verified vendor IP access; owner supplies WAF/hosting logs. |
| 18 | AI referral monitoring | NOT VERIFIED → NOT VERIFIED | Analytics property and observed source/medium values unavailable; owner supplies aggregate acquisition report. |

Totals: **4 PASS, 9 PARTIAL, 0 FAIL, 3 NOT VERIFIED, 2 NOT APPLICABLE**. Public links and retrieval observations do not prove actual bot access, physical product facts or Category 06 completion. Review checkpoints #1–2 are satisfied as reviews; policy deployment remains separate.
## Analytics owner instructions

In the existing analytics property, open traffic acquisition for a stated recent date range, inspect actual session source/medium values for ChatGPT, Gemini, Perplexity, Claude and Copilot where present, and add landing pages, engagement and available conversion events. Export aggregated rows and distinguish zero from inaccessible. Direct/app/stripped referrals cannot reliably be attributed to AI; do not classify all direct traffic as AI. No traffic, revenue or sales were measured. Inspect deployed tags/consent without changing them. No analytics configuration modified.

## Working-tree review and proposed commit

Stage 4: `frontend/src/lib/product-condition.ts`, product and laptop hub templates, `scripts/test-product-condition.cjs`, `scripts/test-product-description-investigation.cjs`. Stage 5: `frontend/src/app/robots.ts`, `frontend/src/lib/product-description-text.ts`, product template, `scripts/test-technical-seo.cjs`, `scripts/test-aio-stage5.cjs`. Stage 6: `frontend/src/app/robots.ts`, `frontend/public/llms.txt`, `scripts/test-aio-stage5.cjs`, public-observation report and this report. Existing `ai-optimization-report/` is untracked and includes earlier audit, matrix and plans; proposed commit may include its contents after owner review. Unrelated pre-existing untracked on-page reports, search intelligence/technical SEO reports and staging scripts are excluded. Do not stage any files. Proposed commit file list:

- `frontend/src/app/(storefront)/laptops/page.tsx`
- `frontend/src/app/(storefront)/product/[slug]/page.tsx`
- `frontend/src/app/robots.ts`
- `frontend/public/llms.txt`
- `frontend/src/lib/product-condition.ts`
- `frontend/src/lib/product-description-text.ts`
- `scripts/test-aio-stage5.cjs`
- `scripts/test-product-condition.cjs`
- `scripts/test-product-description-investigation.cjs`
- `scripts/test-technical-seo.cjs`
- `ai-optimization-report/audit-summary.md`, `url-coverage-matrix.csv`, `corrective-plan.md`, `corrective-execution.md`, `stage-5-verification.md`, `stage-6-pre-deployment.md`, `stage-6-production-observations.json`

Suggested message: `Improve AI crawler controls and product structured data`. No environment files, lockfiles, credentials, database settings or unrelated tracked application files appear in `git status`; this is a working-tree review, not an exhaustive secrets scanner. `.next` is build output, not a proposed commit file. Commit, push and deployment each require separate approval. Final build outcome follows.



## Final complete build and local server

After the initial sandboxed EACCES evidence, the standard network-permission mechanism allowed `npm.cmd run build` to connect to the configured database. Two builds succeeded; the final build ran after `frontend/public/llms.txt` was added and exited **0**, compiling, type-checking and generating **216/216** pages. This comparison strongly supports an execution-network restriction as the prior blocker, while the precise operating-system/policy mechanism is not established. It is not evidence of changed database credentials or security settings. Existing `pg` SSL-mode future-change and query-concurrency deprecation warnings appeared; TLS verification was not disabled. `node --test scripts/test-*.cjs` passed **77/77** after final changes; targeted ESLint passed, standalone TypeScript passed after the final application TypeScript change, and the final Next build's own TypeScript passed. `git diff --check` passed with a line-ending advisory.

The completed build was started locally on port 3189. GET `/llms.txt` returned 200 `text/plain; charset=UTF-8` with the exact reviewed content; GET `/robots.txt` returned 200 `text/plain` with the exact rules above. The local server was stopped. No live website changes were made. Production still returned wildcard-only robots and 404 llms before any deployment.

**READY for separate owner-authorized commit/deployment:** essential scoped code and tests completed, final build passed, reviewed working-tree file list excludes unrelated owner changes, and no critical implementation/security defect is known. This is pre-deployment readiness, not a claim that Category 06 is complete or the changes are live. Post-deployment: verify live robots/llms, authenticated bot access in hosting/WAF logs, analytics, and remaining owner-confirmed product facts. No staging, commit, push or deployment occurred.

