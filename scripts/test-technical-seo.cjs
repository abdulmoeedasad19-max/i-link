const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');

const frontend = path.resolve(__dirname, '../frontend');
const source = file => fs.readFileSync(path.join(frontend, file), 'utf8');
const base = 'https://ilink.com.pk';

// Execute the real TypeScript modules with synthetic repositories, without
// starting Next.js or connecting to a database.
function fixture(staging) {
  let reads = 0;
  const listing = async () => { reads++; return { products: [], total: 49 }; };
  const mocks = {
    '@/lib/site-config': { siteConfig: { url: base } },
    '@/lib/site-environment': { isStaging: staging },
    './src/lib/site-environment': { isStaging: staging },
    '@/lib/products-repository': {
      getProductsByCategory: listing, getProductsByCollectionSlug: listing,
      getLaptopsByMaxPrice: listing,
      getAllProducts: async () => { reads++; return [{ slug: 'in-stock' }, { slug: 'out-of-stock' }]; },
    },
    '@/lib/categories-repository': { getAllCategories: async () => [{ slug: 'laptops', href: '/laptops' }, { slug: 'screens', href: '/shop/screens' }] },
    '@/lib/brands-repository': { getAllBrands: async () => [{ slug: 'example' }] },
    '@/lib/blog-repository': { getPublishedPostSlugs: async () => [{ slug: 'article', updatedAt: new Date('2020-01-02T00:00:00Z') }] },
    react: { cache: fn => fn },
  };
  function load(file) {
    const exports = {};
    const code = ts.transpileModule(source(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
    const requireMock = name => {
      if (name === '@/lib/listing-seo') return load('src/lib/listing-seo.ts');
      if (name in mocks) return mocks[name];
      return {};
    };
    vm.runInNewContext(code, { exports, require: requireMock, URL, process: { env: {} } }, { filename: file });
    return exports;
  }
  return { load, reads: () => reads };
}

const listingPaths = ['', 'student', 'business', 'office', 'programming', 'gaming', 'under-50000', 'under-75000', 'under-100000', 'under-150000'];
test('all ten laptop metadata functions agree with listing pagination', async () => {
  for (const suffix of listingPaths) {
    const route = '/laptops' + (suffix ? '/' + suffix : '');
    const file = `src/app/(storefront)/laptops/${suffix ? suffix + '/' : ''}page.tsx`;
    const { generateMetadata } = fixture(false).load(file);
    const metadata = async page => generateMetadata({ searchParams: Promise.resolve({ page, utm_source: 'test' }) });
    for (const value of [undefined, '1', '0', '-1', 'bad', ['2', '3']]) {
      assert.equal((await metadata(value)).alternates.canonical, route, `${route}: ${value}`);
    }
    // Existing listing behavior intentionally uses parseInt for partial strings.
    for (const value of ['2', '02', '2junk']) assert.equal((await metadata(value)).alternates.canonical, `${route}?page=2`);
    assert.equal((await metadata('3')).alternates.canonical, `${route}?page=3`);
    const missing = await metadata('4');
    assert.equal(missing.alternates, null);
    assert.equal(missing.robots.index, false);
    assert.match(source(file), /listingPage\(resolvedSearchParams\.page\)/);
    assert.match(source(file), /listingCanonicalPath\(/);
  }
});

test('empty and invalid page inputs do not invent pagination canonicals', () => {
  const seo = fixture(false).load('src/lib/listing-seo.ts');
  assert.equal(seo.listingMetadata('/laptops', 1, 0, 24).alternates.canonical, '/laptops');
  assert.equal(seo.listingMetadata('/laptops', 2, 0, 24).robots.index, false);
  assert.equal(seo.listingPage('9'.repeat(400)), 1);
  assert.equal(seo.listingPage('2147483647'), 1);
});

test('production and staging indexing, sitemap and robots behavior', async () => {
  for (const staging of [false, true]) {
    const f = fixture(staging);
    const config = f.load('next.config.ts').default;
    const headers = await config.headers();
    assert.equal(headers.length, staging ? 1 : 0);
    if (staging) {
      assert.equal(headers[0].source, '/:path*');
      assert.equal(headers[0].headers[0].key, 'X-Robots-Tag');
      assert.equal(headers[0].headers[0].value, 'noindex, nofollow');
    }
    assert.equal(f.load('src/app/(storefront)/layout.tsx').metadata.robots.index, !staging);
    const robots = f.load('src/app/robots.ts').default();
    assert.equal(robots.rules.allow, '/');
    assert(!robots.rules.disallow.includes('/cart'));
    assert(robots.rules.disallow.includes('/wishlist'));
    assert.equal(f.load('src/app/(storefront)/cart/layout.tsx').metadata.robots.index, false);
    assert.equal(f.load('src/app/(storefront)/track-order/page.tsx').metadata.robots.index, false);
    assert.equal(robots.sitemap, staging ? undefined : `${base}/sitemap.xml`);
    const sitemap = await f.load('src/app/sitemap.ts').default();
    if (staging) { assert.equal(sitemap.length, 0); assert.equal(f.reads(), 0); }
    else {
      assert(sitemap.every(entry => entry.url.startsWith(base + '/')));
      assert.equal(sitemap.filter(entry => entry.url === base + '/laptops').length, 1);
      assert(sitemap.some(entry => entry.url === base + '/product/out-of-stock'));
      assert.equal(sitemap.find(entry => entry.url.endsWith('/blog/article')).lastModified.toISOString(), '2020-01-02T00:00:00.000Z');
      assert(sitemap.filter(entry => !entry.url.endsWith('/blog/article')).every(entry => !entry.lastModified));
      for (const path of ['/login', '/signup', '/checkout', '/cart', '/account', '/unsubscribe', '/business/quotation', '/track-order']) {
        assert(!sitemap.some(entry => entry.url === base + path), path);
      }
    }
  }
});

test('explicit staging setting is required and production host redirect is preserved', async () => {
  const js = ts.transpileModule(source('src/lib/site-environment.ts'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  for (const [value, expected] of [[undefined, false], ['production', false], ['staging', true]]) {
    const exports = {}; vm.runInNewContext(js, { exports, process: { env: { ILINK_SITE_ENV: value } } });
    assert.equal(exports.isStaging, expected);
  }
  const redirect = (await fixture(false).load('next.config.ts').default.redirects()).find(rule => rule.has?.some(item => item.type === 'host'));
  assert.equal(redirect.permanent, true);
  assert.equal(redirect.destination, `${base}/:path*`);
  const host = new RegExp(`^(?:${redirect.has[0].value})$`);
  assert(host.test('www.ilink.com.pk'));
  assert(!host.test('ilink.com.pk'));
});
