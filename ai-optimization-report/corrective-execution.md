# Category 06 — Stage 4 corrective execution and local verification

17 December 2026, Pakistan time. **Local changes only; production deployment not authorized or verified.** Stage 1–3 evidence, history and 69-row historical matrix remain in this directory. No fresh production HTTP, hosting, database or analytics access was available that would justify repeating prior failed attempts. Current count, live llms.txt, robots, deployed revision and real vendor crawler access remain unknown.

## Batch A — implemented

Files: `frontend/src/lib/product-condition.ts` (new shared mapper), `frontend/src/app/(storefront)/product/[slug]/page.tsx`, `frontend/src/app/(storefront)/laptops/page.tsx`, `scripts/test-product-condition.cjs`. The scoped Product and laptop-hub CollectionPage Offer paths now use the same helper. Previously `includes("new")` interpreted `renewed` as NewCondition, and `refurbished` emitted UsedCondition. Now exact case-insensitive, whitespace-trimmed `new`, `used`, and `refurbished` tags map respectively to Schema.org NewCondition, UsedCondition and RefurbishedCondition. Missing, unsupported and conflicting explicit tags yield no serialized itemCondition. Condition-like unsupported phrases, such as `open box` and `renewed`, also suppress a competing exact label. Other independent category/brand tags do not. Repeated matching labels do not create a conflict. Existing tags are editorial signals, not proof of physical condition; no product records changed, and 33 historical condition questions still need owner evidence. The product template already displays its tags. No new individual facts are invented. Out-of-scope brand and shop-category templates still contain their previous mapping and require separate scope approval.

Tested the actual two server components with fixture products, parsing JSON-LD for each recognized label, renewed, conflicting and missing cases, and verifying matching offers, out-of-stock state and product URL. Separate tests cover case, whitespace, duplicates, marketing terms, substring collisions and conflicting labels. The helper only interprets tags; it cannot establish physical condition or ensure another data field does not contradict an explicit tag. Owner fact review and live data comparison remain necessary. No robots, middleware, canonical, availability, forms or rental behavior changed.

## Batch B — description investigation, no application change

`frontend/src/app/(storefront)/product/[slug]/page.tsx` supplies `product.description` unchanged to JSON-LD, but passes the same description through DOMPurify for the visible product description. `scripts/test-product-description-investigation.cjs` exercises plain text, HTML with entities, empty descriptions and a synthetic sanitizer-removal example. For the synthetic input `<p>16 GB RAM</p><script>Lifetime warranty included</script>`, the visible sanitized text is `16 GB RAM`, while the JSON-LD description string still contains the script element and the fictitious warranty phrase. JSON is escaped by existing serialization; this is a **synthetic representation/content-parity issue**, not evidence of executable script, an actual product claim, a stale real description, or actual unsupported warranty. Harmless markup/entity representation differences alone are not defects. No authenticated catalogue facts were available to assess real specs or claims. The synthetic example demonstrates that sanitizer-removed content can remain in structured data. Proposed separately approvable correction, after confirming real impact: derive JSON-LD description from the existing sanitized text extractor in `frontend/src/lib/product-description-text.ts`, retaining approved owner-review behavior and validating parity with representative descriptions; inspect implications for six protected slugs before any changes. No Batch B application code modified.

## Proposed llms.txt draft — review only

The following is a draft inside this report, not a deployed or created file. Live endpoint existence and each canonical must be verified before any implementation. Product count, inventory and non-public links are deliberately excluded.

```text
# i.Link Systems & Solutions

> Technology retailer in Islamabad offering laptops and other IT equipment, with laptop and projector rental enquiries.

## Main pages
- [Home](https://ilink.com.pk/): Products and business services.
- [Laptops](https://ilink.com.pk/laptops): Browse laptop listings.
- [Laptop rental](https://ilink.com.pk/laptop-rental): Rental options and quotation information.
- [Projector rental](https://ilink.com.pk/projector-rental): Projector enquiries and quotations.

## Laptop collections
- [Student laptops](https://ilink.com.pk/laptops/student)
- [Business laptops](https://ilink.com.pk/laptops/business)
- [Office laptops](https://ilink.com.pk/laptops/office)
- [Programming laptops](https://ilink.com.pk/laptops/programming)
- [Gaming laptops](https://ilink.com.pk/laptops/gaming)
- [Under PKR 50,000](https://ilink.com.pk/laptops/under-50000)
- [Under PKR 75,000](https://ilink.com.pk/laptops/under-75000)
- [Under PKR 100,000](https://ilink.com.pk/laptops/under-100000)
- [Under PKR 150,000](https://ilink.com.pk/laptops/under-150000)
```

If owner approves after checking production, a small static index of stable hubs is maintainable without product-level updates. Dynamic generation is warranted only for a demonstrated consumer need for changing active product URLs, with inventory consistency, privacy, invalidation and failure tests. Do not hardcode a historical total. `llms-full.txt` remains NOT APPLICABLE to this store/service site absent a real maintained documentation use case. Both are optional conventions, not a promise of AI visibility or ranking.

## Proposed crawler policy — not implemented

Local `frontend/src/app/robots.ts` currently has wildcard allow `/`, disallow `/wishlist`; actual current production rules and genuine crawler access are unverified. Preserve public search and user-directed access and existing security. Allow OAI-SearchBot, Claude-SearchBot and PerplexityBot for search, ChatGPT-User, Claude-User and Perplexity-User for user-directed retrieval, and Googlebot and Bingbot for conventional search, subject to each provider's documented treatment and effective rules. **No policy change is required merely to restate the existing local wildcard.** No real-crawler allowlisting or WAF bypass is proposed without verified logs and specific approval. The user-directed agents may have provider-specific robots behavior; a user-agent string is not authentication.

Training policy remains owner choice: independently consider disallowing GPTBot and ClaudeBot if the owner elects to restrict model training. Google-Extended is a product token, not an independent crawler; limiting it affects certain training **and non-Search grounding**, so decide that tradeoff separately. Google Search generative AI grounding uses a separate Search Console control; Microsoft also documents distinct training and grounding preferences. Perplexity's documented crawlers are distinguished by search and user retrieval, so do not label PerplexityBot a training crawler without evidence. Before any provider-specific group, review vendor matching/inheritance and reproduce applicable existing restrictions, since a more specific group can replace wildcard rules. Never disclose private material or rely on robots as authentication. Official references checked: [OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler), [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers), [Google-Extended](https://developers.google.com/crawling/docs/google-extended), [Google Search AI controls](https://developers.google.com/search/docs/fundamentals/gen-ai-controls), [Microsoft](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/). Owner must approve exact provider-specific policy before implementation.

## Checkpoint reassessment

| # | Checkpoint | Status | Evidence / remaining dependency |
|---|---|---|---|
| 1 | Search crawler policies | PARTIAL | Local wildcard and historical ordinary response; current effective rule and verified vendor traffic unknown. |
| 2 | Training policies separately | PARTIAL | Provider purposes reviewed; owner decisions and live controls unknown. |
| 3 | Access aligned with owner preferences | NOT VERIFIED | Owner provider-specific decisions and live settings absent. |
| 4 | Public content without unnecessary authentication | PARTIAL | Local matcher and historic access; current production/edge scope unknown. |
| 5 | Important information readable text | PARTIAL | Historic SSR; actual catalogue and live pages need verification. |
| 6 | AI-readable architecture | PARTIAL | Historical scoped canonical/heading evidence; current full inventory and crawler access unknown. |
| 7 | Accurate structured data | PARTIAL | Local condition path improved and component fixtures passed; physical conditions, actual live data, validation, and description parity need follow-up. |
| 8 | Brand and entity consistency | PARTIAL | Shared entity and historic sample; owner must confirm remaining facts. |
| 9 | Clear business purpose | PARTIAL | Historic and extracted pages explain services; all current claims not verified. |
| 10 | Optional llms.txt created | NOT VERIFIED | Draft only; production endpoint unavailable. |
| 11 | llms.txt description | NOT VERIFIED | Proposed text awaits approval and live review. |
| 12 | llms.txt URL coverage | NOT VERIFIED | Draft links need live canonical checks. |
| 13 | llms.txt links verified | NOT VERIFIED | No live file or link verification. |
| 14 | llms.txt automatically updated | NOT VERIFIED | No live mechanism observed; static hub-only approach proposed. |
| 15 | llms-full.txt suitability | NOT APPLICABLE | No meaningful documentation use case. |
| 16 | No confidential AI-readable-file exposure | NOT VERIFIED | No production file/edge review. |
| 17 | Hosting/firewall crawler access | NOT VERIFIED | No verified crawler logs or WAF review. |
| 18 | AI referrals monitored | NOT VERIFIED | Analytics property and actual referral counts unavailable. |

Totals: **0 PASS, 8 PARTIAL, 0 FAIL, 9 NOT VERIFIED, 1 NOT APPLICABLE**. Local testing does not upgrade production-dependent checkpoints.

## Remaining owner decisions and evidence

Review Batch A changes and exact-label editorial semantics; confirm per-product condition data. Approve a separate Batch B change only if desired after reviewing synthetic parity evidence and protected-slug implications. Decide independently whether to permit or block GPTBot and ClaudeBot, how to handle combined Google-Extended uses and Microsoft training/grounding, and whether to publish the llms draft after live endpoint checks. Supply read-only production responses/headers, authoritative timestamped product inventory including active out-of-stock items, hosting deployment and verified bot/WAF logs, and aggregate analytics source/medium reports as detailed in `corrective-plan.md`. None requires weakening security or submitting a quotation.

Deployment readiness is limited to local review pending the verification results below and owner approval. No commit, push, deployment, indexing request, quotation submission, live file creation, crawler policy change, configuration change or database mutation was made. A deployment, commit and push each need separate authorization.

## Local verification results

- Existing suite plus condition tests: **72/72 passed** (`node --test scripts/test-*.cjs`), before the later addition of the description-investigation file. After the last minor guard adjustment, the focused condition and description suites passed **5/5**, including both actual component fixture renderings. The last adjustment adds conservative handling for `unused`; the full suite was not rerun after it.
- Targeted ESLint and standalone TypeScript (`tsc --noEmit --incremental false`) passed after the final change. Initial PowerShell `npx` invocation was blocked by execution policy; invoking the installed ESLint JavaScript entry point directly succeeded without weakening settings.
- Production build **failed**. Before the final small guard adjustment, Next compiled successfully and its TypeScript phase passed, then Prisma returned `EACCES` while collecting `/blog/[slug]` page data from the configured database. No production build success is claimed. Prior standalone TypeScript and component-fixture SSR are not substitutes for a complete build or real browser/live testing.
- The test fixtures exercise scoped product and hub structured data, including an out-of-stock offer and canonical product URL; the wider existing suite covers local laptop landing metadata, rental links and existing authentication/indexing behavior. These are regression checks, not proof of interactive quotation delivery or current production behavior. Browser access and authorized live hosting checks remain unavailable.

**Release state:** not ready to claim production readiness until a complete build and relevant live verification succeed. Changes are left uncommitted for review; separately authorize any commit, push or deployment.

# Stage 5 update — 17 December 2026

Stage 4's pending crawler-policy approval and description-fix approval are superseded by the owner's explicit Stage 5 authorization. The local GPTBot/ClaudeBot block and scoped shared-sanitized description parity correction are implemented; Google-Extended is unchanged and llms.txt remains blocked by unavailable production verification. No deployment or repository action was authorized or performed. See `stage-5-verification.md` for current results, limitations, and all 18 checkpoints; Stage 4 results above remain historical.

# Stage 6 update — 17 December 2026

The approved Google-Extended exception is explicit locally; GPTBot/ClaudeBot remain blocked and existing wildcard restrictions preserved. Production llms.txt returned 404 and all 14 proposed links were checked, so the conditionally approved static file was created locally and verified at 200 text/plain. The final full build succeeded on authorized network access, with 216/216 pages generated, and 77/77 local tests passed. Current anonymous production inventory matches the 56 historical product URLs with 51/5 Offer stock split. See `stage-6-pre-deployment.md` for complete current assessment; earlier blocked statuses above are historical. No deployment or Git repository action occurred.
