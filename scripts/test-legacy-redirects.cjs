const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');
const { getPathMatch } = require('../frontend/node_modules/next/dist/shared/lib/router/utils/path-match');
const { checkCustomRoutes } = require('../frontend/node_modules/next/dist/lib/load-custom-routes');
const { prepareDestination } = require('../frontend/node_modules/next/dist/shared/lib/router/utils/prepare-destination');

const code = ts.transpileModule(fs.readFileSync('frontend/next.config.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const exportsObject = {};
vm.runInNewContext(code, { exports: exportsObject, require: () => ({ isStaging: false }) });

test('legacy redirects are exact, permanent and use the canonical host', async () => {
  const rules = await exportsObject.default.redirects();
  checkCustomRoutes(rules, 'redirect');
  const expected = {
    '/product-category/laptops': '/laptops',
    '/product-category/mouse': '/shop/mouse',
    '/product-category/pc-casing': '/shop/cases',
    '/product-category/keyboard': '/shop/keyboards',
    '/product-category/headphones': '/shop/headsets',
    '/product-tag/pc-casing': '/shop/cases',
    '/product-tag/business-laptop': '/laptops/business',
    '/brand/dell': '/brands/dell',
    '/my-account': '/account',
    '/my-account/lost-password': '/forgot-password',
  };
  const legacy = rules.filter(rule => !rule.has);
  assert.equal(legacy.length, Object.keys(expected).length);
  for (const [source, destination] of Object.entries(expected)) {
    const matching = legacy.filter(rule => getPathMatch(rule.source)(source));
    assert.equal(matching.length, 1, source);
    assert(getPathMatch(matching[0].source)(source + '/'), source + '/');
    assert.equal(matching[0].destination, `https://ilink.com.pk${destination}`);
    assert.equal(matching[0].permanent, true);
    assert(!legacy.some(rule => getPathMatch(rule.source)(destination)), 'destination must not match another legacy redirect');
  }
  const host = rules.find(rule => rule.has?.some(item => item.type === 'host'));
  assert(host);
  assert.equal(host.destination, 'https://ilink.com.pk/:path*');
  assert(rules.indexOf(host) > rules.indexOf(legacy[legacy.length - 1]));
});

test('legacy query parameters pass through redirects without creating an action', async () => {
  const rules = await exportsObject.default.redirects();
  const rule = rules.find(item => item.source === '/product-category/pc-casing');
  const query = { 'add-to-cart': '795', remove_item: 'synthetic', _wpnonce: 'synthetic' };
  const result = prepareDestination({ destination: rule.destination, params: {}, query, appendParamsToQuery: false });
  for (const [key, value] of Object.entries(query)) assert.equal(result.parsedDestination.query[key], value);
  assert.equal(result.parsedDestination.pathname, '/shop/cases');
});

test('unverified and obsolete paths have no legacy redirect rule', async () => {
  const rules = (await exportsObject.default.redirects()).filter(rule => !rule.has);
  const unresolved = [
    '/product-category/speaker', '/product-category/laptops/dell',
    '/brand/dell/page/2', '/shop/page/2', '/shop/page/3',
    ...['business-laptop-dell', '14-inch-dell-laptop', '14-inch-business-laptop',
      'hp-probook-640-g5', 'hp-core-i5-7th-gen-laptop', 'hp-probook-450-g4',
      'dell-laptop-256gb-ssd', 'dell-laptop-8gb-ram', '6th-gen-dell-laptop',
      'dell-latitude-5480', 'hp-elitebook-850-g6'].map(slug => `/product-tag/${slug}`),
    '/feed', '/cgi-bin/example', '/_next/static/media/83afe278b6a6bb3c-s.p.2bn3s6zvc0dyp.woff2',
  ];
  for (const source of unresolved) assert(!rules.some(rule => getPathMatch(rule.source)(source)), source);
});
