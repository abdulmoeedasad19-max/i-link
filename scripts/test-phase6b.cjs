const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');
const React = require('../frontend/node_modules/react');
const { renderToStaticMarkup } = require('../frontend/node_modules/react-dom/server');
function load(path, imports = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(path, 'utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true}}).outputText;
  vm.runInNewContext(code, {exports, require: (name) => imports[name] || require(name), console});
  return exports;
}
const { productContentWarnings: warnings } = load('frontend/src/lib/product-editor-warnings.ts');
const warningModule = load('frontend/src/components/admin/products/product-content-warnings.tsx', {
  '@/lib/product-editor-warnings': {productContentWarnings: warnings},
  'react/jsx-runtime': require('../frontend/node_modules/react/jsx-runtime'),
});
test('detects historical malformed metadata, short text and alt fragments', () => {
  for (const value of ['Get the laptop with  , , and  from i.Link.', 'Powered by an Intel   and supported by  and , this laptop works.', 'Dell XPS 13 laptop with and', 'Laptop with 16GB RAM,']) {
    assert.ok(warnings(value).some(x => x.includes('incomplete')), value);
  }
});
test('flags empty HTML lists, empty items and explicit empty specification fields', () => {
  for (const value of ['<h2>Key Specifications</h2><ul></ul>', '<ul><li>16GB RAM</li><li>&nbsp;<br></li></ul>', 'Details\nRAM: \nStorage: 512GB', 'Details\r\nRAM:\r\nStorage: 512GB']) {
    assert.ok(warnings(value).some(x => x.includes('appears empty')), value);
  }
});
test('leaves valid product copy, optional blanks, entities and decorative markup alone', () => {
  for (const value of ['', '   ', 'HP laptop with Intel Core i5, 16GB RAM, and 512GB SSD.', 'RAM: 16GB\nStorage: 512GB', '<ul><li>RAM: 16GB &amp; storage</li></ul>', 'Image of laptop, front view', '<script>with , ,</script><p>Complete description.</p>', '<ul><li><img src="/photo.jpg" alt="Product"></li></ul>']) {
    assert.equal(warnings(value).length, 0, value);
  }
});
test('advice is escaped, identified and explicitly non-blocking', () => {
  const html = renderToStaticMarkup(React.createElement(warningModule.default, {id:'advice', value:'<ul></ul> with , , <script>alert(1)</script>'}));
  assert.match(html, /id="advice"/);
  assert.match(html, /Saving is still available/);
  assert.doesNotMatch(html, /<script>/);
});
test('form and image inputs wire advisory state without modifying submit actions or SEO overrides', () => {
  const form = fs.readFileSync('frontend/src/components/admin/products/product-form.tsx','utf8');
  const seo = fs.readFileSync('frontend/src/components/admin/products/product-seo-section.tsx','utf8');
  const images = fs.readFileSync('frontend/src/components/admin/products/product-images-manager.tsx','utf8');
  assert.match(form, /action=\{formAction\}/);
  assert.match(form, /defaultValue=\{product\?\.shortDescription \?\? undefined\}/);
  for (const id of ['short-description-advice','description-advice']) assert.ok(form.includes(`aria-describedby="${id}"`) && form.includes(`id="${id}"`));
  assert.match(seo, /value=\{seoDescription\}/);
  assert.match(seo, /seoDescription\.trim\(\) \|\| fallbackDescription/);
  assert.match(seo, /id="seo-description-advice" value=\{seoDescription\}/);
  assert.match(images, /image-alt-advice-\$\{image\.id\}/);
  assert.match(images, /id="new-image-alt-advice" value=\{altText\}/);
  assert.doesNotMatch(form + seo + images, /disabled=\{[^}]*warnings/);
});
test('create and edit forms render warnings while retaining fields, overrides and enabled submit', () => {
  const jsx = require('../frontend/node_modules/react/jsx-runtime');
  const Field = ({children}) => React.createElement('div', null, children);
  const Button = ({children, href, ...props}) => React.createElement(href ? 'a' : 'button', href ? {href} : props, children);
  const common = {'react': React, 'react/jsx-runtime': jsx, '@/components/ui/form-field': {Field, inputClass: () => ''}, '@/components/admin/products/product-content-warnings': warningModule};
  const seo = load('frontend/src/components/admin/products/product-seo-section.tsx', {...common, 'lucide-react': {ChevronDown: () => null}, '@/lib/site-config': {siteConfig: {name:'i.Link', url:'https://ilink.com.pk'}}});
  const form = load('frontend/src/components/admin/products/product-form.tsx', {...common,
    '@/components/ui/button': Button,
    '@/app/admin/products/actions': {createProduct: async () => ({}), updateProduct: async () => ({})},
    '@/components/admin/products/product-seo-section': seo,
    '@/components/admin/products/product-tags-input': () => null,
    '@/components/admin/products/product-image-staging-upload': () => null,
  });
  const base = {categories: [], brands: []};
  const create = renderToStaticMarkup(React.createElement(form.default, {...base, mode:'create'}));
  assert.match(create, /Create Product/);
  const product = {id:'fixture', name:'Example', slug:'example', description:'<ul></ul>', shortDescription:'RAM:', seoDescription:'Example with , ,', categoryId:'', stock:0};
  const edit = renderToStaticMarkup(React.createElement(form.default, {...base, mode:'edit', product}));
  assert.match(edit, /name="id" value="fixture"/);
  assert.match(edit, /name="description"[^>]*>&lt;ul&gt;&lt;\/ul&gt;/);
  assert.match(edit, /name="seoDescription"[^>]*>Example with , ,/);
  assert.match(edit, /specifications list or field appears empty/);
  assert.match(edit, /wording may be incomplete/);
  assert.match(edit, /<button type="submit"[^>]*>Save Changes<\/button>/);
});
test('budget copy stays truthful and synchronized with social and collection metadata', () => {
  for (const amount of ['50000','75000']) {
    const src=fs.readFileSync(`frontend/src/app/(storefront)/laptops/under-${amount}/page.tsx`,'utf8');
    const descriptions=[...src.matchAll(/description: "([^"\n]+)"/g)].map(m=>m[1]);
    assert.equal(descriptions[0], descriptions[1]);
    assert.match(descriptions[0], /compare individual configurations/);
    assert.doesNotMatch(descriptions[0], /dynamically updated|in stock/i);
    assert.match(src, /socialMetadata\(\{ \.\.\.baseMetadata/);
    assert.ok(src.includes(`getLaptopsByMaxPrice(${amount}, page, PAGE_SIZE)`));
  }
});
test('specific anchors match their preserved actual destination', () => {
  const business=fs.readFileSync('frontend/src/app/(storefront)/laptops/business/page.tsx','utf8');
  const budget=fs.readFileSync('frontend/src/app/(storefront)/laptops/under-75000/page.tsx','utf8');
  const low=fs.readFileSync('frontend/src/app/(storefront)/laptops/under-50000/page.tsx','utf8');
  const high=fs.readFileSync('frontend/src/app/(storefront)/laptops/under-150000/page.tsx','utf8');
  for (const [src, destination, label] of [[business,'lenovo','Lenovo products'],[business,'hp','HP products'],[business,'dell','Dell products'],[budget,'dell','Dell products'],[budget,'lenovo','Lenovo products']]) {
    assert.match(src,new RegExp(`href="/brands/${destination}"[^>]*>\\s*${label}\\s*</Link>`));
  }
  assert.match(low, /href="\/laptops\/student"[^>]*>student laptops<\/Link>/);
  assert.match(high, /href="\/laptops\/gaming"[^>]*>gaming laptops<\/Link>/);
});
