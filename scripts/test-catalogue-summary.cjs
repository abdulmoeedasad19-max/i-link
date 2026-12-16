const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');
function load(path, requireMock = require) {
  const exports = {};
  const output = ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  vm.runInNewContext(output, { exports, require: requireMock, console, Map, Number, Math });
  return exports;
}
const lib = load('frontend/src/lib/catalogue-summary.ts');
const asPlain = (value) => JSON.parse(JSON.stringify(value));
const item = (status, stock, price, brand = null, category = null) => ({ status, stock, price, brand, category });
test('full catalogue separates active from stock and excludes invalid prices', () => {
  const b = { name: 'HP', slug: 'hp' }, c = { name: 'Laptops', slug: 'laptops' };
  const rows = [item('ACTIVE', 1, 40000, b, c), item('ACTIVE', 2, 60000, b, c), item('ACTIVE', 0, 500, b, c), item('DRAFT', 5, 1), item('ACTIVE', 1, NaN), item('ACTIVE', 1, -5)];
  assert.deepEqual(asPlain(lib.summarizeCatalogue(rows)), { activeListings: 5, inStockListings: 4, brands: [b], categories: [c], priceRange: { min: 40000, max: 60000 } });
});
test('empty and unpriced stock do not produce fabricated ranges', () => {
  assert.deepEqual(asPlain(lib.summarizeCatalogue([])), { activeListings: 0, inStockListings: 0, brands: [], categories: [], priceRange: null });
  assert.equal(lib.summarizeCatalogue([item('ACTIVE', 1, Infinity), item('ACTIVE', 0, 100)]).priceRange, null);
});
test('brand introduction respects admin copy and avoids laptop assumptions', () => {
  assert.equal(lib.brandDisplayDescription({ name: 'Cisco' }), 'Explore Cisco products at i.Link Systems & Solutions.');
  assert.equal(lib.brandDisplayDescription({ name: 'HP', description: '  Owner copy  ' }), 'Owner copy');
});
test('repository reads a complete filtered set without pagination', async () => {
  let args;
  const row = { status: 'ACTIVE', stock: 1, price: { toNumber: () => 1200 }, brand: null, category: { name: 'RAM', slug: 'ram' } };
  const mock = { product: { findMany: async (query) => { args = query; return [row]; } } };
  const repo = load('frontend/src/lib/products-repository.ts', (name) => {
    if (name === 'server-only') return {};
    if (name === '@/lib/db') return { db: mock };
    if (name === '@/lib/catalogue-summary') return lib;
    throw Error(`unexpected dependency ${name}`);
  });
  const result = await repo.getCatalogueSummary({ categorySlug: 'ram', maxPrice: 2000 });
  assert.equal(result.activeListings, 1); assert.equal(result.priceRange.min, 1200);
  assert.equal(args.where.status, 'ACTIVE'); assert.equal(args.where.category.slug, 'ram'); assert.equal(args.where.price.lte, 2000);
  assert.equal('skip' in args, false); assert.equal('take' in args, false);
  await assert.rejects(repo.getCatalogueSummary({ maxPrice: 0 }), /Invalid catalogue price ceiling/);
});

test('brand CollectionPage description preserves admin priority and neutral fallback', () => {
  for (const name of ['Cisco', 'Hikvision', 'HP']) {
    assert.equal(lib.brandCollectionDescription({ name }), lib.brandDisplayDescription({ name }));
    assert.doesNotMatch(lib.brandCollectionDescription({ name }), /laptops|computers/i);
  }
  assert.equal(lib.brandCollectionDescription({ name: 'Cisco', description: 'Editorial', seoDescription: 'SEO override' }), 'SEO override');
  assert.equal(lib.brandCollectionDescription({ name: 'Cisco', description: 'Editorial' }), 'Editorial');
  const page = fs.readFileSync('frontend/src/app/(storefront)/brands/[slug]/page.tsx', 'utf8');
  assert.match(page, /description: brandCollectionDescription\(brand\)/);
});
