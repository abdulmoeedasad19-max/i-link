const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');
const paths = ['', 'student', 'business', 'office', 'programming', 'gaming', 'under-50000', 'under-75000', 'under-100000', 'under-150000'];
const pathFor = (slug) => `frontend/src/app/(storefront)/laptops/${slug ? `${slug}/` : ''}page.tsx`;
for (const slug of paths) test(`${slug || 'hub'} preserves filtered listings and avoids stock/price summaries`, () => {
  const src = fs.readFileSync(pathFor(slug), 'utf8');
  assert.match(src, /activeListingSummary\(total\)/);
  assert.doesNotMatch(src, /getCatalogueSummary\(|inStockListings|priceRange/);
  assert.match(src, /listingMetadata\(/);
  if (!slug) assert.match(src, /getProductsByCategory\("laptops"/);
  else if (slug.startsWith('under-')) assert.ok(src.includes(`getLaptopsByMaxPrice(${slug.slice(6)}, page, PAGE_SIZE)`));
  else assert.ok(src.includes(`getProductsByCollectionSlug("${slug}", page, PAGE_SIZE)`));
});
test('active listing totals do not imply in-stock inventory', () => {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('frontend/src/lib/catalogue-summary.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports });
  assert.equal(exports.activeListingSummary(0), '0 active listings. Availability varies by product.');
  assert.equal(exports.activeListingSummary(1), '1 active listing. Availability varies by product.');
  assert.equal(exports.activeListingSummary(42), '42 active listings. Availability varies by product.');
  assert.equal(exports.activeListingSummary(-1), null);
});
