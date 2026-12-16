const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');
const purifier = require('../frontend/node_modules/isomorphic-dompurify');
function load(path, imports = {}) {
 const exports = {};
 const code = ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 vm.runInNewContext(code,{exports,require:name=>imports[name] || {}});
 return exports;
}
const {productDescriptionText} = load('frontend/src/lib/product-description-text.ts',{'isomorphic-dompurify':purifier});
const {productMetadataCopy} = load('frontend/src/lib/metadata-copy.ts');
test('HTML fallback extracts safe readable text with block spacing and entities',()=>{
 const text=productDescriptionText('<h3>Specs &amp; details</h3><p>16GB&nbsp;RAM<br>256GB SSD</p><script>alert(1)</script><style>bad</style><p>Fast <b>storage</b></p>');
 assert.equal(text,'Specs & details 16GB RAM 256GB SSD Fast storage');
 assert.equal(productMetadataCopy({name:'HP EliteBook',description:text}).description,'HP EliteBook — Specs & details 16GB RAM 256GB SSD Fast storage');
});
test('malformed markup, encoded characters and blank descriptions are safe',()=>{
 assert.equal(productDescriptionText('<p>A &lt; B <b>and &#x26; more'), 'A < B and & more');
 assert.equal(productDescriptionText('<script>ignore</script><p> &nbsp; </p>'), '');
 assert.equal(productMetadataCopy({name:'Dell XPS',description:productDescriptionText('<script>x</script>')}).description,'Dell XPS');
});
test('explicit SEO override and long identifier remain intact',()=>{
 const name='i.Link Vanguard RTX 4070 Gaming PC';
 const description=productDescriptionText('<p>Memory &amp; storage</p>');
 assert.equal(productMetadataCopy({name,description,seoDescription:'  Owner description  '}).description,'Owner description');
 assert.equal(productMetadataCopy({name,description}).title,name);
});
test('gallery keeps descriptive main image and decorative button thumbnails',()=>{
 const s=fs.readFileSync('frontend/src/components/sections/product-image-gallery.tsx','utf8');
 assert.match(s,/active\.altText\?\.trim\(\) \|\| productName/);
 assert.match(s,/<Image src=\{img\.url\} alt=\{preserveOwnerReview/);
 assert.match(s,/Show image \$/);
});

test('all six unresolved product metadata fallbacks remain unchanged',()=>{
 const { productMetadataDescription } = load('frontend/src/lib/product-description-text.ts',{'isomorphic-dompurify':purifier});
 const slugs=['hp-elitebook-840g6-ci7-8th-gen-8gb-ram-256gb-ssd-14-led','hp-elitebook-840g6-ci7-8th-gen-8gb-ram-256gb-ssd-14-led-2','hp-elitebook-840g7-ci5-10th-gen-16gb-ram-256gb-ssd-14-led','hp-elitebook-840-g7-ci5-10th-gen-16gb-ram-256gb-ssd-14-led','hp-probook-650g8-ci5-11th-gen-16gb-ram-512gb-ssd-15-6-led-fhd','hp-probook-650g8-ci5-11th-gen-16gb-ram-512gb-ssd-15-6-led-fhd-2'];
 for (const slug of slugs) assert.equal(productMetadataDescription(slug,'<p>Original</p>'),'<p>Original</p>');
 assert.equal(productMetadataDescription('new-product','<p>Original</p>'),'Original');
});
test('product page generates matching clean SEO, Open Graph and Twitter fallback', async()=>{
 const parser = load('frontend/src/lib/product-description-text.ts',{'isomorphic-dompurify':purifier});
 const meta = load('frontend/src/lib/metadata-copy.ts');
 const product={slug:'example',name:'Example Laptop',description:'<h2>Specs &amp; details</h2><p>16GB RAM</p><script>bad()</script>',image:'/example.jpg'};
 const page=load('frontend/src/app/(storefront)/product/[slug]/page.tsx',{'@/lib/product-route':{requirePublicProduct:async()=>product},'@/lib/metadata-copy':meta,'@/lib/product-description-text':parser});
 const result=await page.generateMetadata({params:Promise.resolve({slug:'example'})});
 assert.equal(result.description,'Example Laptop — Specs & details 16GB RAM');
 assert.equal(result.openGraph.description,result.description);assert.equal(result.twitter.description,result.description);
 product.seoDescription='Owner & approved';
 const overridden=await page.generateMetadata({params:Promise.resolve({slug:'example'})});
 assert.equal(overridden.description,'Owner & approved');
});
test('updated landing descriptions remain distinct and structured-data copy stays aligned',()=>{
 const slugs=['','student','office','business','gaming','programming','under-50000','under-75000','under-100000','under-150000'];
 const descriptions=slugs.map(slug=>{
  const s=fs.readFileSync(`frontend/src/app/(storefront)/laptops/${slug ? slug+'/' : ''}page.tsx`,'utf8');
  const d=s.match(/const baseMetadata = \{[\s\S]*?description: "([^"]+)"/)[1];
  assert.ok(s.includes(`description: "${d}"`));
  return d;
 });
 assert.equal(new Set(descriptions).size,descriptions.length);
});

test('landing metadata is free of corrupted possessives and encoding artifacts',()=>{
 for(const slug of ['business','gaming','programming','under-150000']) {
  const source=fs.readFileSync(`frontend/src/app/(storefront)/laptops/${slug}/page.tsx`,'utf8');
  const descriptions=[...source.matchAll(/description: "([^"\n]+)"/g)].map(m=>m[1]);
  assert.ok(descriptions.length>=2);
  for(const value of descriptions) {
   assert.doesNotMatch(value,/[A-Za-z]\?[sS]\b|\uFFFD|\u00e2\u20ac|\u00c3|\u00c2/);
   assert.ok([...value].every(ch=>ch.codePointAt(0)<128),`${slug}: metadata should use ASCII`);
  }
  assert.equal(descriptions[0],descriptions[1]);
 }
});
