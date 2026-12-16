const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');
const React = require('../frontend/node_modules/react');
const {renderToStaticMarkup} = require('../frontend/node_modules/react-dom/server');
const jsx = require('../frontend/node_modules/react/jsx-runtime');
function load(path, imports = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(path,'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2017,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
  vm.runInNewContext(code,{exports,require:name=>imports[name] || require(name),console});
  return exports;
}
const tabs = load('frontend/src/components/sections/product-detail-tabs.tsx',{'react':React,'react/jsx-runtime':jsx}).default;
const alt = load('frontend/src/lib/product-image-alt.ts');
test('initial server HTML includes the description and correctly related tabs and panels',()=>{
  const html=renderToStaticMarkup(React.createElement(tabs,{description:React.createElement('p',null,'Visible product information'),reviews:'Customer reviews',reviewCount:2}));
  assert.match(html,/Visible product information/);
  assert.match(html,/id="tab-description"[^>]*aria-selected="true"[^>]*aria-controls="panel-description"[^>]*tabindex="0"/);
  assert.match(html,/id="panel-reviews"[^>]*aria-labelledby="tab-reviews"[^>]*hidden/);
});
test('keyboard navigation moves focus and selected panel; protected mode stays unchanged',async()=>{
  const {JSDOM}=require('../frontend/node_modules/jsdom');
  const dom=new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>',{url:'https://example.test'});
  const old={window:global.window,document:global.document,navigator:Object.getOwnPropertyDescriptor(global,'navigator'),act:global.IS_REACT_ACT_ENVIRONMENT};
  global.window=dom.window;global.document=dom.window.document;Object.defineProperty(global,'navigator',{configurable:true,value:dom.window.navigator});global.IS_REACT_ACT_ENVIRONMENT=true;
  try {
    const {createRoot}=require('../frontend/node_modules/react-dom/client');
    const root=createRoot(document.getElementById('root'));
    const props={description:React.createElement('p',null,'Product details'),reviews:'Review content',reviewCount:3};
    await React.act(async()=>root.render(React.createElement(tabs,props)));
    const d=document.getElementById('tab-description'),r=document.getElementById('tab-reviews');
    const pd=document.getElementById('panel-description'),pr=document.getElementById('panel-reviews');
    assert.equal(d.tabIndex,0);assert.equal(r.tabIndex,-1);assert.equal(pd.hidden,false);assert.equal(pr.hidden,true);
    d.focus();const key=(node,name)=>node.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:name,bubbles:true,cancelable:true}));
    await React.act(async()=>key(d,'ArrowRight'));
    assert.equal(document.activeElement,r);assert.equal(r.getAttribute('aria-selected'),'true');assert.equal(r.tabIndex,0);assert.equal(d.tabIndex,-1);assert.equal(pr.hidden,false);assert.equal(pd.hidden,true);
    await React.act(async()=>key(r,'End'));assert.equal(document.activeElement,r);
    await React.act(async()=>key(r,'Home'));assert.equal(document.activeElement,d);assert.equal(pd.hidden,false);
    await React.act(async()=>key(d,'End'));assert.equal(document.activeElement,r);assert.equal(pr.hidden,false);
    await React.act(async()=>key(r,'ArrowRight'));assert.equal(document.activeElement,d);
    await React.act(async()=>key(d,'ArrowLeft'));assert.equal(document.activeElement,r);
    await React.act(async()=>d.click());assert.equal(d.getAttribute('aria-selected'),'true');
    await React.act(async()=>root.unmount());
    const legacy=createRoot(document.getElementById('root'));
    await React.act(async()=>legacy.render(React.createElement(tabs,{...props,preserveOwnerReview:true})));
    const ld=document.getElementById('tab-description'),lr=document.getElementById('tab-reviews');
    ld.focus();await React.act(async()=>key(ld,'ArrowRight'));
    assert.equal(document.activeElement,ld);assert.equal(ld.getAttribute('aria-selected'),'true');assert.equal(lr.hasAttribute('tabindex'),false);assert.equal(document.getElementById('product-details-heading'),null);
    await React.act(async()=>legacy.unmount());
  } finally {dom.window.close();global.window=old.window;global.document=old.document;if(old.navigator)Object.defineProperty(global,'navigator',old.navigator);else delete global.navigator;global.IS_REACT_ACT_ENVIRONMENT=old.act;}
});
test('generated alternatives use the product name only when it is complete',()=>{
  assert.equal(alt.generatedProductImageAlt('  HP   EliteBook  '),'HP EliteBook');
  for(const name of ['', 'Laptop with and', 'Laptop,', 'Laptop with , ,']) assert.equal(alt.generatedProductImageAlt(name),'Product image');
  assert.equal(alt.generatedProductImageAlt('Laptop with 16GB RAM, 512GB SSD'),'Laptop with 16GB RAM, 512GB SSD');
});
test('gallery preserves editorial alt, decorative thumbnails and protected legacy output',()=>{
  const Image=({src,alt})=>React.createElement('img',{src,alt});
  const gallery=load('frontend/src/components/sections/product-image-gallery.tsx',{'react':React,'react/jsx-runtime':jsx,'next/image':Image,'@/lib/product-image-alt':alt}).default;
  const render=(props)=>renderToStaticMarkup(React.createElement(gallery,{images:[{url:'/a.jpg',altText:null},{url:'/b.jpg',altText:'Side'}],productName:'Laptop with and',inStock:true,...props}));
  assert.match(render({}),/alt="Product image"/);
  assert.match(render({images:[{url:'/a.jpg',altText:'  Owner supplied view  '}]}),/alt="Owner supplied view"/);
  assert.match(render({}),/alt=""/);
  assert.match(render({preserveOwnerReview:true}),/alt="Laptop with and"/);
  assert.match(render({preserveOwnerReview:true}),/alt="Side"/);
});
test('listing heading structure covers populated and empty states without changing H1',()=>{
  for(const slug of ['business','student','office','programming','gaming','under-50000','under-75000','under-100000','under-150000']){
    const src=fs.readFileSync(`frontend/src/app/(storefront)/laptops/${slug}/page.tsx`,'utf8');
    assert.match(src,/as="h1"/);assert.match(src,/<h2 className="sr-only">Laptop listings<\/h2>\s*\{products.length > 0/);
  }
  for(const file of ['shop/[category]/page.tsx','shop/(catalog)/page.tsx']) {
    const src=fs.readFileSync(`frontend/src/app/(storefront)/${file}`,'utf8');assert.match(src,/as="h1"/);assert.match(src,/<h2 className="sr-only">Product listings<\/h2>/);
  }
  const brand=fs.readFileSync('frontend/src/app/(storefront)/brands/[slug]/page.tsx','utf8');
  assert.match(brand,/<h2 className="mt-4 text-lg font-bold text-navy">\s*More \{brand.name\} coming soon\s*<\/h2>/);
});
test('remaining anchors describe existing destinations',()=>{
  const hub=fs.readFileSync('frontend/src/app/(storefront)/laptops/page.tsx','utf8');
  for(const [slug,name] of [['hp','HP Products'],['dell','Dell Products'],['lenovo','Lenovo Products']]) assert.match(hub,new RegExp(`href="/brands/${slug}"[^>]*>\\s*${name}\\s*</Link>`));
  for(const slug of ['under-100000','under-150000']) assert.match(fs.readFileSync(`frontend/src/app/(storefront)/laptops/${slug}/page.tsx`,'utf8'),/href="\/laptops\/programming"[^>]*>programming laptops<\/Link>/);
});
