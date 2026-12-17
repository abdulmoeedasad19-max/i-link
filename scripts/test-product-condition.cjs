const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');
const React = require('../frontend/node_modules/react');
const jsx = require('../frontend/node_modules/react/jsx-runtime');
const { renderToStaticMarkup } = require('../frontend/node_modules/react-dom/server');

function load(path, imports = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
  vm.runInNewContext(code, { exports, require: (name) => name in imports ? imports[name] : require(name), console });
  return exports;
}
const lib = load('frontend/src/lib/product-condition.ts');
const conditions = { new: 'https://schema.org/NewCondition', used: 'https://schema.org/UsedCondition', refurbished: 'https://schema.org/RefurbishedCondition' };
test('explicit condition labels map exactly, case and surrounding whitespace aside', () => {
  for (const [label, value] of Object.entries(conditions)) {
    assert.equal(lib.productConditionFromTags([`  ${label.toUpperCase()} `]), value);
    assert.equal(lib.productConditionFromTags([label, label, 'HP']), value);
  }
});
test('missing, unsupported, substring, and conflicting conditions are omitted', () => {
  for (const tags of [[], ['renewed'], ['brand new'], ['new arrival'], ['unused'], ['used for work'], ['like new'], ['factory refurbished'], [''], ['new', 'used'], ['used', 'refurbished'], ['new', 'refurbished'], ['new', 'renewed'], ['used', 'open box'], ['refurbished', 'pre-owned']]) {
    assert.equal(lib.productConditionFromTags(tags), undefined, JSON.stringify(tags));
  }
});

test('product and laptop hub emit matching JSON-LD for real component fixtures', async () => {
  let tags = [];
  let description = '<p>16 GB RAM</p>';
  const getProduct = () => ({ name:'Fixture laptop', slug:'fixture-laptop', description, shortDescription:'16 GB RAM', price:100, compareAtPrice:null, stock:0, tags, images:[], image:'/fixture.jpg', category:'Laptops', categorySlug:'laptops', categoryId:'cat', brand:'HP', brandSlug:'hp', brandId:'brand', sku:null });
  const noop = () => null;
  const purifier = require('../frontend/node_modules/isomorphic-dompurify');
  const descriptionLib = load('frontend/src/lib/product-description-text.ts', {'isomorphic-dompurify': purifier});
  const imports = {
    'react': { ...React, cache: (f) => f }, 'react/jsx-runtime': jsx,
    'next/link': noop, 'lucide-react': new Proxy({}, {get: () => noop}),
    'isomorphic-dompurify': { sanitize: (s) => s },
    '@/lib/product-condition': lib,
    '@/lib/utils': { safeJsonLd: JSON.stringify, formatPrice: (p) => String(p) },
    '@/lib/site-config': { siteConfig: { url: 'https://ilink.com.pk' } },
    '@/lib/products-repository': { getAllProducts: async () => [getProduct()], getProductsByCategory: async () => ({products:[getProduct()],total:1}) },
    '@/lib/product-route': { requirePublicProduct: async () => getProduct() },
    '@/lib/reviews': { getProductRatingSummary: async () => ({reviewCount:0,averageRating:null}) },
    '@/lib/metadata-copy': { productMetadataCopy: () => ({}) },
    '@/lib/product-description-text': descriptionLib,
    '@/lib/listing-seo': { listingPage: () => 1, listingCanonicalPath: () => '/laptops', listingMetadata: () => ({}) },
    '@/lib/catalogue-summary': { activeListingSummary: () => '' },
    '@/lib/social-metadata': { socialMetadata: () => ({}) },
  };
  for (const name of ['container','section-heading','pagination','badge']) imports[`@/components/ui/${name}`] = noop;
  for (const name of ['product-actions','product-reviews','product-image-gallery','product-detail-tabs','related-products','product-card']) imports[`@/components/sections/${name}`] = noop;
  imports['@/components/ui/container'] = ({children}) => React.createElement('div', null, children);
  imports['@/components/sections/product-detail-tabs'] = ({description}) => React.createElement('section', null, description);
  const product = load('frontend/src/app/(storefront)/product/[slug]/page.tsx', imports).default;
  const hub = load('frontend/src/app/(storefront)/laptops/page.tsx', imports).default;
  const jsons = (element) => [...renderToStaticMarkup(element).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  for (const [input, expected] of [[['new'],conditions.new],[['used'],conditions.used],[['refurbished'],conditions.refurbished],[['renewed'],undefined],[['new','used'],undefined],[[],undefined]]) {
    tags = input;
    const p = jsons(await product({params:Promise.resolve({slug:'fixture-laptop'})})).find((j) => j['@type'] === 'Product');
    const h = jsons(await hub({searchParams:Promise.resolve({})})).find((j) => j['@type'] === 'CollectionPage').mainEntity.itemListElement[0].item;
    assert.equal(p.offers.itemCondition, expected); assert.equal(h.offers.itemCondition, expected);
    assert.equal(p.offers.availability, 'https://schema.org/OutOfStock'); assert.equal(h.offers.availability, 'https://schema.org/OutOfStock');
    assert.equal(p.offers.url, 'https://ilink.com.pk/product/fixture-laptop');
  }
  for (const [input, expected] of [['Plain 16GB', 'Plain 16GB'], ['<p>16GB &amp; 512GB</p><script>unsupported claim</script>', '16GB & 512GB'], ['', undefined], [null, undefined]]) {
    description = input;
    const element = await product({params:Promise.resolve({slug:'fixture-laptop'})});
    const html = renderToStaticMarkup(element);
    const data = jsons(element).find((j) => j['@type'] === 'Product');
    assert.equal(data.description, expected);
    assert.doesNotMatch(html, /unsupported claim/);
  }
});

