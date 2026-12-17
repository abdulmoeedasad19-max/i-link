const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');
const Module = require('node:module');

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
    '@/lib/product-description-text': { productMetadataDescription: (_slug, value) => value, isOwnerReviewProduct: () => false },
    '@/lib/product-route': { requirePublicProduct: async slug => ({ slug, name: 'Example', description: 'Example product', image: '/example.jpg' }) },
    '@/lib/category-route': { requirePublicCategory: async () => ({ name: 'Example category', description: 'Example category description' }) },
    '@/lib/products-repository': {
      getProductsByCategory: listing, getProductsByCollectionSlug: listing,
      getProductsByBrand: listing,
      getLaptopsByMaxPrice: listing,
      getAllProducts: async () => { reads++; return [{ slug: 'in-stock' }, { slug: 'out-of-stock' }]; },
    },
    '@/lib/categories-repository': { getAllCategories: async () => [{ slug: 'laptops', href: '/laptops' }, { slug: 'screens', href: '/shop/screens' }] },
    '@/lib/brands-repository': { getAllBrands: async () => [{ slug: 'example' }], getBrandBySlug: async slug => ({ slug, name: 'Example' }) },
    '@/lib/blog-repository': {
      getPublishedPostSlugs: async () => [{ slug: 'article', updatedAt: new Date('2020-01-02T00:00:00Z') }],
      getPublishedPostBySlug: async slug => ({ slug, title: 'Article', seoTitle: 'Custom Article', seoDescription: 'Custom article description', excerpt: 'Excerpt', keywords: [], author: 'Author', image: '/article.jpg', imageAlt: 'Article' }),
    },
    '@/components/sections/why-ilink': { features: [] },
    '@/components/sections/b2b-solutions': { sectors: [], services: [] },
    react: { cache: fn => fn },
  };
  function load(file) {
    const exports = {};
    const code = ts.transpileModule(source(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
    const requireMock = name => {
      if (name === '@/lib/listing-seo') return load('src/lib/listing-seo.ts');
      if (name === '@/lib/metadata-copy') return load('src/lib/metadata-copy.ts');
      if (name === '@/lib/social-metadata') return load('src/lib/social-metadata.ts');
      if (name in mocks) return mocks[name];
      return {};
    };
    vm.runInNewContext(code, { exports, require: requireMock, URL, URLSearchParams, process: { env: {} } }, { filename: file });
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

test('brand and category metadata follow the shared pagination policy', async () => {
  for (const [file, params, route] of [
    ['src/app/(storefront)/brands/[slug]/page.tsx', { slug: 'example' }, '/brands/example'],
    ['src/app/(storefront)/shop/[category]/page.tsx', { category: 'example' }, '/shop/example'],
  ]) {
    const page = fixture(false).load(file);
    const get = value => page.generateMetadata({ params: Promise.resolve(params), searchParams: Promise.resolve({ page: value, utm_source: 'test' }) });
    assert.equal((await get('1')).alternates.canonical, route);
    assert.equal((await get('2')).alternates.canonical, `${route}?page=2`);
    const missing = await get('4');
    assert.equal(missing.alternates, null);
    assert.equal(missing.robots.index, false);
  }
});

test('pagination links keep filters and use the clean first page', () => {
  const { paginationHref } = fixture(false).load('src/components/ui/pagination.tsx');
  assert.equal(paginationHref('/shop/example?color=blue&page=3#results', 1), '/shop/example?color=blue#results');
  assert.equal(paginationHref('/shop/example?color=blue', 2), '/shop/example?color=blue&page=2');
  assert.equal(paginationHref('/laptops', 1), '/laptops');
});

test('Next metadata resolution keeps 404 defaults clear and public and private metadata intact', async () => {
  // The framework resolver imports the server-only marker; this isolated
  // offline test exercises its real metadata merge without starting Next.
  const originalLoad = Module._load;
  let accumulateMetadata;
  try {
    Module._load = function(name, ...args) {
      return name === 'server-only' ? {} : originalLoad.call(this, name, ...args);
    };
    ({ accumulateMetadata } = require('../frontend/node_modules/next/dist/lib/metadata/resolve-metadata'));
  } finally {
    Module._load = originalLoad;
  }
  const f = fixture(false);
  const root = f.load('src/app/(storefront)/layout.tsx').metadata;
  const resolve = (child, pathname) => accumulateMetadata(pathname, [[root, null], [child, null]], Promise.resolve(pathname), { trailingSlash: false });
  const missing = await resolve(null, '/product/missing');
  assert.equal(missing.alternates?.canonical ?? null, null);
  assert(!/\bindex\b/.test(missing.robots?.basic ?? ''));
  assert(!/(?:^|,\s*)index(?:,|$)/.test(missing.robots?.googleBot ?? ''));
  const homepage = await resolve(f.load('src/app/(storefront)/page.tsx').metadata, '/');
  assert.equal(homepage.alternates.canonical.url, 'https://ilink.com.pk');
  assert.equal(homepage.openGraph.images[0].url, 'https://ilink.com.pk/brand/ilink-logo.jpeg');
  assert.equal(homepage.twitter.images[0].url, 'https://ilink.com.pk/brand/ilink-logo.jpeg');
  assert.equal(homepage.twitter.card, 'summary_large_image');
  assert.equal(homepage.openGraph.images[0].width, undefined);
  assert.equal(homepage.openGraph.images[0].height, undefined);
  const productMetadata = await f.load('src/app/(storefront)/product/[slug]/page.tsx').generateMetadata({ params: Promise.resolve({ slug: 'example' }) });
  const product = await resolve(productMetadata, '/product/example');
  assert.equal(product.alternates.canonical.url, 'https://ilink.com.pk/product/example');
  const resolveNested = (child, pathname) => accumulateMetadata(pathname, [[root, null], [null, null], [child, null]], Promise.resolve(pathname), { trailingSlash: false });
  assert.equal((await resolveNested(productMetadata, '/product/example')).title.absolute, 'Example | i.Link Systems & Solutions');
  const rental = await resolveNested(f.load('src/app/(storefront)/laptop-rental/page.tsx').metadata, '/laptop-rental');
  assert.equal(rental.title.absolute, 'Laptop Rental in Pakistan | Laptops on Rent | i.Link Systems & Solutions');
  const branded = await resolveNested({ title: f.load('src/lib/metadata-copy.ts').titleForTemplate('i.Link Vanguard RTX 4070 Gaming PC') }, '/product/example');
  assert.equal(branded.title.absolute, 'i.Link Vanguard RTX 4070 Gaming PC | i.Link Systems & Solutions');
  const nestedProduct = await resolveNested(productMetadata, '/product/example');
  assert.equal(nestedProduct.openGraph.title.absolute, 'Example');
  assert(nestedProduct.openGraph.images[0].url.endsWith('/example.jpg'));
  assert(nestedProduct.twitter.images[0].url.endsWith('/example.jpg'));
  assert.equal(rental.openGraph.title.absolute, 'Laptop Rental in Pakistan | Laptops on Rent | i.Link');
  const studentMetadata = await f.load('src/app/(storefront)/laptops/student/page.tsx').generateMetadata({ searchParams: Promise.resolve({}) });
  const student = await resolveNested(studentMetadata, '/laptops/student');
  assert.equal(student.openGraph.title.absolute, studentMetadata.title);
  assert.equal(student.openGraph.description, studentMetadata.description);
  assert.equal(student.twitter.title.absolute, studentMetadata.title);
  assert.equal(student.twitter.description, studentMetadata.description);
  assert.equal(student.openGraph.url, 'https://ilink.com.pk/laptops/student');
  assert(student.openGraph.images[0].url.endsWith('/brand/ilink-logo.jpeg'));
  assert(student.twitter.images[0].url.endsWith('/brand/ilink-logo.jpeg'));
  const studentPage2 = await f.load('src/app/(storefront)/laptops/student/page.tsx').generateMetadata({ searchParams: Promise.resolve({ page: '2' }) });
  assert.equal(studentPage2.openGraph.url, '/laptops/student?page=2');
  for (const [file, route] of [
    ['src/app/(storefront)/about/page.tsx', '/about'],
    ['src/app/(storefront)/contact/page.tsx', '/contact'],
    ['src/app/(storefront)/business/page.tsx', '/business'],
    ['src/app/(storefront)/shop/(catalog)/page.tsx', '/shop'],
  ]) {
    const page = f.load(file).metadata;
    const resolved = await resolveNested(page, route);
    assert.equal(resolved.openGraph.title.absolute, page.title, route);
    assert.equal(resolved.twitter.description, page.description, route);
    assert.equal(resolved.openGraph.url, `https://ilink.com.pk${route}`);
  }
  const blogMeta = await f.load('src/app/(storefront)/blog/page.tsx').generateMetadata({ searchParams: Promise.resolve({ category: 'Storage & Memory' }) });
  assert.equal(blogMeta.robots.index, false);
  assert.equal(blogMeta.openGraph.title, 'Storage & Memory Articles');
  assert.equal(blogMeta.openGraph.url, '/blog?category=Storage%20%26%20Memory');
  const articleMeta = await f.load('src/app/(storefront)/blog/[slug]/page.tsx').generateMetadata({ params: Promise.resolve({ slug: 'article' }) });
  const article = await resolveNested(articleMeta, '/blog/article');
  assert.equal(article.openGraph.title.absolute, 'Custom Article');
  assert.equal(article.twitter.description, 'Custom article description');
  assert(article.openGraph.images[0].url.endsWith('/article.jpg'));
  const categoryMetadata = await f.load('src/app/(storefront)/shop/[category]/page.tsx').generateMetadata({ params: Promise.resolve({ category: 'example' }), searchParams: Promise.resolve({}) });
  const category = await resolve(categoryMetadata, '/shop/example');
  assert.equal(category.alternates.canonical.url, 'https://ilink.com.pk/shop/example');
  const nestedCategory = await resolveNested(categoryMetadata, '/shop/example');
  assert.equal(nestedCategory.openGraph.title.absolute, 'Example category');
  assert.equal(nestedCategory.twitter.description, 'Example category description');
  const brandMetadata = await f.load('src/app/(storefront)/brands/[slug]/page.tsx').generateMetadata({ params: Promise.resolve({ slug: 'example' }), searchParams: Promise.resolve({}) });
  const brand = await resolveNested(brandMetadata, '/brands/example');
  assert.equal(brand.openGraph.title.absolute, 'Example Products in Pakistan');
  assert.equal(brand.twitter.description, brandMetadata.description);
  const privatePage = await resolve(f.load('src/app/(storefront)/cart/layout.tsx').metadata, '/cart');
  assert.equal(privatePage.robots.basic, 'noindex, follow');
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
    const rootMetadata = f.load('src/app/(storefront)/layout.tsx').metadata;
    assert.equal(rootMetadata.robots.index, staging ? false : undefined);
    assert.equal(rootMetadata.robots.googleBot?.index, undefined);
    assert.equal(rootMetadata.alternates, undefined);
    if (!staging) {
      assert.equal(rootMetadata.robots.googleBot['max-image-preview'], 'large');
      assert.equal(rootMetadata.robots.googleBot['max-snippet'], -1);
    }
    const robots = f.load('src/app/robots.ts').default();
    const wildcard = robots.rules.find(rule => rule.userAgent === '*');
    assert.equal(wildcard.allow, '/');
    assert(!wildcard.disallow.includes('/cart'));
    assert(wildcard.disallow.includes('/wishlist'));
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
