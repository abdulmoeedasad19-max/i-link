const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');

function load(file, mocks) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(`frontend/${file}`, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  vm.runInNewContext(code, {
    exports,
    require: name => Object.hasOwn(mocks, name) ? mocks[name] : {},
  }, { filename: file });
  return exports;
}

function fixture({ product = null, redirect = null, error = null } = {}) {
  const calls = [];
  const notFound = () => { throw Object.assign(new Error('not found'), { code: 'NOT_FOUND' }); };
  const permanentRedirect = url => { throw Object.assign(new Error('redirect'), { code: 'REDIRECT', url }); };
  const repository = {
    getProductBySlug: async slug => { calls.push(['product', slug]); if (error) throw error; return product; },
    getProductRedirect: async slug => { calls.push(['redirect', slug]); return redirect; },
    getAllProducts: async () => [],
  };
  const route = load('src/lib/product-route.ts', {
    'server-only': {}, react: { cache: fn => fn },
    'next/navigation': { notFound, permanentRedirect },
    '@/lib/products-repository': repository,
  });
  const layout = load('src/app/(storefront)/product/[slug]/layout.tsx', {
    '@/lib/product-route': route,
  }).default;
  const page = load('src/app/(storefront)/product/[slug]/page.tsx', {
    '@/lib/product-route': route, '@/lib/products-repository': repository,
    '@/lib/metadata-copy': load('src/lib/metadata-copy.ts', {}),
    '@/lib/product-description-text': { productMetadataDescription: (_slug, value) => value, isOwnerReviewProduct: () => false },
  });
  return { route, layout, page, calls };
}

test('layout rejects any missing product before rendering children', async () => {
  for (const slug of ['missing-product', 'dell-core-i5-3rd-laptop-price-in-pakistan']) {
    const f = fixture();
    await assert.rejects(f.layout({ children: 'content', params: Promise.resolve({ slug }) }), error => error.code === 'NOT_FOUND');
    await assert.rejects(f.page.generateMetadata({ params: Promise.resolve({ slug }) }), error => error.code === 'NOT_FOUND');
    await assert.rejects(f.page.default({ params: Promise.resolve({ slug }) }), error => error.code === 'NOT_FOUND');
  }
});

test('valid and out-of-stock products pass the layout and retain metadata', async () => {
  for (const stock of [4, 0]) {
    const product = { slug: 'example', stock, name: 'Example', description: 'Example description', image: '/example.jpg' };
    const f = fixture({ product });
    assert.equal(await f.layout({ children: 'content', params: Promise.resolve({ slug: 'example' }) }), 'content');
    const metadata = await f.page.generateMetadata({ params: Promise.resolve({ slug: 'example' }) });
    assert.equal(metadata.alternates.canonical, '/product/example');
    assert.equal(metadata.title, 'Example');
    assert(!f.calls.some(([kind]) => kind === 'redirect'));
  }
});

test('historical product redirects and repository errors retain their behavior', async () => {
  const f = fixture({ redirect: 'current-product' });
  await assert.rejects(f.layout({ children: null, params: Promise.resolve({ slug: 'old-product' }) }),
    error => error.code === 'REDIRECT' && error.url === '/product/current-product');
  const failure = new Error('synthetic repository failure');
  await assert.rejects(fixture({ error: failure }).route.requirePublicProduct('example'), error => error === failure);
});

test('product layout remains outside its segment loading boundary', () => {
  assert(fs.existsSync('frontend/src/app/(storefront)/product/[slug]/loading.tsx'));
  const layout = fs.readFileSync('frontend/src/app/(storefront)/product/[slug]/layout.tsx', 'utf8');
  assert.match(layout, /await requirePublicProduct\(slug\)/);
  assert(!fs.existsSync('frontend/src/app/(storefront)/product/loading.tsx'));
  assert(!fs.existsSync('frontend/src/app/(storefront)/loading.tsx'));
});
