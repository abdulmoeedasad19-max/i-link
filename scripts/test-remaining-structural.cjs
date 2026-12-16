const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');
const React = require('../frontend/node_modules/react');
const jsx = require('../frontend/node_modules/react/jsx-runtime');
const {renderToStaticMarkup} = require('../frontend/node_modules/react-dom/server');
const {JSDOM} = require('../frontend/node_modules/jsdom');
function load(path, imports) {
  const exports={};
  const code=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2017,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
  vm.runInNewContext(code,{exports,require:n=>imports[n] || require(n),console});
  return exports;
}
const Link=({children,...props})=>React.createElement('a',props,children);
const Image=({src,alt})=>React.createElement('img',{src,alt});
const Badge=({children})=>React.createElement('span',null,children);
const card=load('frontend/src/components/sections/product-card.tsx',{'react/jsx-runtime':jsx,'next/link':Link,'next/image':Image,'@/components/ui/badge':Badge,'@/lib/utils':{formatPrice:n=>`Rs ${n}`}}).default;
const product={id:'fixture',name:'Laptop & Co 14',slug:'laptop-co',image:'/image.jpg',category:'Laptops',brand:'Example',stock:1,price:100,compareAtPrice:150};
test('rental preview renders sibling product and quote links without nested anchors',()=>{
  const html=renderToStaticMarkup(React.createElement(card,{product,isRentalPreview:true}));
  assert.doesNotMatch(html,/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<a\b/i);
  const d=new JSDOM(html).window.document;const links=[...d.querySelectorAll('a')];
  assert.equal(links.length,2);assert.equal(links[0].getAttribute('href'),'/product/laptop-co');
  assert.equal(links[1].getAttribute('href'),`https://wa.me/923318852808?text=${encodeURIComponent('Hi i.Link, I am interested in renting the Laptop & Co 14. Please share rental pricing and availability.')}`);
  assert.equal(links[1].getAttribute('target'),'_blank');assert.equal(links[1].getAttribute('rel'),'noopener noreferrer');
  assert.equal(links[1].textContent,'Request Rental Quote');assert.equal(d.querySelectorAll('a a').length,0);
  assert.equal(links[0].querySelector('img').getAttribute('alt'),product.name);assert.equal(links[0].querySelector('h3').textContent,product.name);
  assert.match(d.body.innerHTML,/group block overflow-hidden/);assert.match(d.body.innerHTML,/hover:-translate-y-1\.5/);
});
test('normal cards retain one product link, names, discount and stock states',()=>{
  for(const stock of [0,1]){const html=renderToStaticMarkup(React.createElement(card,{product:{...product,stock}}));const d=new JSDOM(html).window.document;const links=d.querySelectorAll('a');
    assert.equal(links.length,1);assert.equal(links[0].getAttribute('href'),'/product/laptop-co');assert.equal(links[0].querySelector('img').alt,product.name);assert.match(links[0].textContent,stock?/In Stock/:/Unavailable/);assert.match(links[0].textContent,/Rs 150/);
  }
});
test('protected slugs retain their normal product navigation and unchanged image alternatives',()=>{
 const slugs=['hp-elitebook-840g6-ci7-8th-gen-8gb-ram-256gb-ssd-14-led','hp-elitebook-840g6-ci7-8th-gen-8gb-ram-256gb-ssd-14-led-2','hp-elitebook-840g7-ci5-10th-gen-16gb-ram-256gb-ssd-14-led','hp-elitebook-840-g7-ci5-10th-gen-16gb-ram-256gb-ssd-14-led','hp-probook-650g8-ci5-11th-gen-16gb-ram-512gb-ssd-15-6-led-fhd','hp-probook-650g8-ci5-11th-gen-16gb-ram-512gb-ssd-15-6-led-fhd-2'];
 for(const slug of slugs){const d=new JSDOM(renderToStaticMarkup(React.createElement(card,{product:{...product,slug}}))).window.document;assert.equal(d.querySelector('a').getAttribute('href'),`/product/${slug}`);assert.equal(d.querySelector('img').alt,product.name);}
});
const Container=({children})=>React.createElement('div',null,children);
const SectionHeading=({as='h2',title})=>React.createElement(as,null,title);
const Button=({children,...props})=>React.createElement('button',props,children);
const common={'react/jsx-runtime':jsx,'@/components/ui/container':Container,'@/components/ui/section-heading':SectionHeading,'@/components/ui/button':Button,'@/components/sections/product-card':card,'lucide-react':{Search:()=>null,SearchX:()=>null,Heart:()=>null,Trash2:()=>null}};
test('search rendered headings cover empty, populated and no-results cases and retain noindex metadata',async()=>{
 let results=[];const page=load('frontend/src/app/(storefront)/search/page.tsx',{...common,'@/lib/products-repository':{searchProducts:async()=>results}});
 for(const [q,items,expected] of [['',[],null],['x',[product],'Product results'],['x',[],'No products found']]){results=items;const tree=await page.default({searchParams:Promise.resolve({q})});const d=new JSDOM(renderToStaticMarkup(tree)).window.document;assert.equal(d.querySelectorAll('h1').length,1);assert.equal(d.querySelector('h1').textContent,'Search Results');if(expected)assert.equal(d.querySelector('h2').textContent,expected);if(items.length)assert.equal(d.querySelector('h3').textContent,product.name);}
 const meta=await page.generateMetadata({searchParams:Promise.resolve({q:'x'})});assert.equal(meta.robots.index,false);assert.equal(meta.robots.follow,true);assert.equal(meta.alternates,undefined);
});
test('wishlist empty and populated branches render logical headings and preserve actions',()=>{
 for(const populated of [false,true]){const react={...React,useEffect:()=>{},useState:()=>[populated?[product]:[],()=>{}]};const page=load('frontend/src/app/(storefront)/wishlist/page.tsx',{...common,'react':react,'@/contexts/wishlist-context':{useWishlist:()=>({productIds:populated?['1']:[],removeFromWishlist:()=>{}})},'@/contexts/cart-context':{useCart:()=>({addToCart:()=>{}})},'@/app/(storefront)/wishlist/actions':{getWishlistDisplayProducts:async()=>[]}}).default;
 const d=new JSDOM(renderToStaticMarkup(React.createElement(page))).window.document;assert.equal(d.querySelectorAll('h1').length,1);if(populated){assert.equal(d.querySelector('h1').textContent,'Your Wishlist');assert.equal(d.querySelector('h2').textContent,'Saved products');assert.equal(d.querySelector('h3').textContent,product.name);assert.match(d.body.textContent,/Add to Cart/);}else assert.equal(d.querySelector('h1').textContent,'Your wishlist is empty');}
});
