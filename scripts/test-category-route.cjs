const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');

function load(file, mocks = {}) {
  const exports = {};
  const source = fs.readFileSync(`frontend/${file}`, 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  vm.runInNewContext(code, { exports, require: name => mocks[name] ?? {} }, { filename: file });
  return exports;
}

function fixture({ rows = {}, error = null } = {}) {
  const calls = [];
  const navigation = {
    notFound: () => { throw Object.assign(new Error('not found'), { code: 'NOT_FOUND' }); },
    permanentRedirect: url => { throw Object.assign(new Error('redirect'), { code: 'REDIRECT', url }); },
  };
  const categories = {
    getCategoryBySlug: async slug => { calls.push(slug); if (error) throw error; return rows[slug] ?? null; },
    getAllCategories: async () => Object.values(rows),
  };
  const siteConfig = load('src/lib/site-config.ts');
  const route = load('src/lib/category-route.ts', {
    react: { cache: fn => fn }, 'next/navigation': navigation,
    '@/lib/categories-repository': categories, '@/lib/site-config': siteConfig,
  });
  const layout = load('src/app/(storefront)/shop/[category]/layout.tsx', { '@/lib/category-route': route }).default;
  const jsx = (type, props) => ({ type, props });
  const page = load('src/app/(storefront)/shop/[category]/page.tsx', {
    react: { cache: fn => fn }, '@/lib/listing-seo': load('src/lib/listing-seo.ts'),
    '@/lib/metadata-copy': load('src/lib/metadata-copy.ts'),
    '@/lib/social-metadata': load('src/lib/social-metadata.ts', { '@/lib/metadata-copy': load('src/lib/metadata-copy.ts') }),
    '@/lib/category-route': route, '@/lib/categories-repository': categories,
    '@/lib/site-config': siteConfig, '@/lib/products-repository': { getProductsByCategory: async () => ({ products: [], total: 0 }) },
    '@/lib/utils': { safeJsonLd: JSON.stringify }, 'react/jsx-runtime': { jsx, jsxs: jsx },
  });
  return { route, layout, page, calls };
}

test('unknown categories are rejected by layout, page and metadata', async () => {
  const f = fixture();
  for (const category of ['unknown-category', 'seo-test-nonexistent-category-98765']) {
    const props = { params: Promise.resolve({ category }), searchParams: Promise.resolve({}) };
    await assert.rejects(f.layout({ ...props, children: 'content' }), error => error.code === 'NOT_FOUND');
    await assert.rejects(f.page.generateMetadata(props), error => error.code === 'NOT_FOUND');
    await assert.rejects(f.page.default(props), error => error.code === 'NOT_FOUND');
  }
});

test('database and menu categories remain valid with an empty product list', async () => {
  const row = { slug: 'empty-category', name: 'Empty category', description: '', seoTitle: null, seoDescription: null };
  const f = fixture({ rows: { 'empty-category': row } });
  for (const category of ['empty-category', 'desktop-pcs', 'computers']) {
    const props = { params: Promise.resolve({ category }), searchParams: Promise.resolve({ page: '2' }) };
    assert.equal(await f.layout({ ...props, children: 'content' }), 'content');
    const first = await f.page.generateMetadata({ ...props, searchParams: Promise.resolve({}) });
    assert.equal(first.alternates.canonical, `/shop/${category}`);
    const metadata = await f.page.generateMetadata(props);
    assert.equal(metadata.alternates, null);
    assert.equal(metadata.robots.index, false);
    assert(await f.page.default(props));
  }
});

test('existing laptop redirect and database errors are preserved', async () => {
  const f = fixture();
  await assert.rejects(f.layout({ params: Promise.resolve({ category: 'laptops' }), children: null }),
    error => error.code === 'REDIRECT' && error.url === '/laptops');
  assert.equal(f.calls.length, 0);
  const failure = new Error('synthetic repository error');
  await assert.rejects(fixture({ error: failure }).route.requirePublicCategory('unknown'), error => error === failure);
});

test('category validation is outside the category loading boundary', () => {
  assert(!fs.existsSync('frontend/src/app/(storefront)/shop/loading.tsx'));
  assert(!fs.existsSync('frontend/src/app/(storefront)/loading.tsx'));
  assert(fs.existsSync('frontend/src/app/(storefront)/shop/(catalog)/page.tsx'));
  assert(fs.existsSync('frontend/src/app/(storefront)/shop/(catalog)/loading.tsx'));
  assert(fs.existsSync('frontend/src/app/(storefront)/shop/[category]/loading.tsx'));
  assert.match(fs.readFileSync('frontend/src/app/(storefront)/shop/[category]/layout.tsx', 'utf8'), /await requirePublicCategory\(category\)/);
});
