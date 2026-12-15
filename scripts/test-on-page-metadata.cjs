const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');
const file = 'frontend/src/lib/metadata-copy.ts';
const exportsObject = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports: exportsObject });
const { titleForTemplate, productMetadataCopy, categoryMetadataCopy, brandMetadataCopy } = exportsObject;

test('only an independent terminal brand suffix is removed', () => {
  assert.equal(titleForTemplate('Dell Latitude | i.Link'), 'Dell Latitude');
  assert.equal(titleForTemplate('Dell — i.Link Systems & Solutions'), 'Dell');
  assert.equal(titleForTemplate('Dell | i.Link | i.Link Systems'), 'Dell');
  assert.equal(titleForTemplate('i.Link Vanguard RTX 4070 Gaming PC'), 'i.Link Vanguard RTX 4070 Gaming PC');
  assert.equal(titleForTemplate('i.Link Custom Build | i.Link Systems'), 'i.Link Custom Build');
  assert.equal(titleForTemplate('i.Link'), 'i.Link');
  assert.equal(titleForTemplate('C++ & R&D — HP 16GB'), 'C++ & R&D — HP 16GB');
});
test('product metadata preserves overrides and differentiates factual fallbacks', () => {
  let p = productMetadataCopy({ name: 'HP 840 G6 8GB', description: 'Business laptop', seoTitle: 'Custom HP | i.Link', seoDescription: 'Owner description' });
  assert.equal(p.title, 'Custom HP'); assert.equal(p.description, 'Owner description');
  p = productMetadataCopy({ name: 'HP 840 G6 8GB', description: 'Business laptop', seoTitle: ' ', seoDescription: ' ' });
  assert.equal(p.title, 'HP 840 G6 8GB'); assert.equal(p.description, 'HP 840 G6 8GB — Business laptop');
  assert.notEqual(p.description, productMetadataCopy({ name: 'HP 840 G6 16GB', description: 'Business laptop' }).description);
  assert.equal(productMetadataCopy({ name: 'A & B' }).description, 'A & B');
});
test('category and brand defaults handle empty fields and admin metadata', () => {
  assert.equal(categoryMetadataCopy({ name: 'Monitors' }).description, 'Explore Monitors at i.Link Systems & Solutions.');
  assert.equal(categoryMetadataCopy({ name: 'Monitors', description: 'Browse our monitors range.' }).description, 'Explore Monitors at i.Link Systems & Solutions.');
  assert.equal(categoryMetadataCopy({ name: 'Monitors', description: 'Displays for work and play.' }).description, 'Displays for work and play.');
  assert.equal(categoryMetadataCopy({ name: 'RAM', seoTitle: 'Memory | i.Link', seoDescription: 'Curated memory' }).title, 'Memory');
  assert.equal(brandMetadataCopy({ name: 'Hikvision' }).title, 'Hikvision Products in Pakistan');
  assert.equal(brandMetadataCopy({ name: 'Dell', seoTitle: 'Custom Dell | i.Link', seoDescription: 'Custom text' }).description, 'Custom text');
});
test('static rental and laptop titles avoid an embedded terminal suffix', () => {
  for (const path of ['laptop-rental', 'projector-rental']) {
    const s = fs.readFileSync(`frontend/src/app/(storefront)/${path}/page.tsx`, 'utf8');
    assert.doesNotMatch(s.match(/\n  title: "([^"]+)"/)[1], /\| i\.Link$/);
  }
  for (const path of ['', 'student', 'business', 'office', 'programming', 'gaming', 'under-50000', 'under-75000', 'under-100000', 'under-150000']) {
    const s = fs.readFileSync(`frontend/src/app/(storefront)/laptops/${path ? path + '/' : ''}page.tsx`, 'utf8');
    assert.doesNotMatch(s.match(/\n  title: "([^"]+)"/)[1], /i\.Link Systems$/);
  }
});
test('social fallback asset exists and broken image path is absent from app source', () => {
  assert(fs.existsSync('frontend/public/brand/ilink-logo.jpeg'));
  function inspect(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) inspect(path);
      else if (/\.(tsx?|jsx?)$/.test(entry.name)) assert.doesNotMatch(fs.readFileSync(path, 'utf8'), /\/og-image\.jpg/, path);
    }
  }
  inspect('frontend/src');
});
