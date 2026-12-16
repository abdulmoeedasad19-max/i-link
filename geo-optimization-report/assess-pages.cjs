// Read-only public retrieval. No credentials, forms or security bypasses.
const https = require('https');
const fs = require('fs');
const { JSDOM } = require('../frontend/node_modules/jsdom');
const historical = require('../keyword-content-strategy-report/inventory-observed.json').map(x => x.path);
const base = 'https://ilink.com.pk';
const fixed = ['/', '/laptops', '/laptop-rental', '/projector-rental', ...['student','business','office','programming','gaming','under-50000','under-75000','under-100000','under-150000'].map(x=>'/laptops/'+x)];
const pause = ms => new Promise(r=>setTimeout(r,ms));
function get(url, n=0) { return new Promise((resolve,reject)=>{
  const u=new URL(url); if(u.protocol!=='https:'||!['ilink.com.pk','www.ilink.com.pk'].includes(u.hostname)) return reject(Error('unexpected destination'));
  const q=https.get(u,{headers:{'User-Agent':'iLink-Content-Review/1.0'}},r=>{
    if(r.statusCode>=300&&r.statusCode<400&&r.headers.location&&n<3){r.resume();return resolve(get(new URL(r.headers.location,u).href,n+1));}
    let html='';r.setEncoding('utf8');r.on('data',x=>html+=x);r.on('end',()=>resolve({status:r.statusCode,url:u.href,headers:r.headers,html}));
  });q.setTimeout(20000,()=>q.destroy(Error('timeout')));q.on('error',reject);
}); }
function parse(path,x){
 const d=new JSDOM(x.html).window.document; const main=d.querySelector('main')||d.body; const visible=main.cloneNode(true);visible.querySelectorAll('script,style').forEach(x=>x.remove());const content=(visible.textContent||'').replace(/\s+/g,' ').trim();
 const scripts=[...d.querySelectorAll('script[type="application/ld+json"]')];let errors=0;const schemas=scripts.flatMap(s=>{try{return [JSON.parse(s.textContent)]}catch{errors++;return []}});
 const product=schemas.find(s=>s['@type']==='Product'); const h1=d.querySelector('h1')?.textContent.trim()||'';
 return {path,status:x.status,final:x.url,canonical:d.querySelector('link[rel="canonical"]')?.href||'',title:d.title,h1,headings:[...main.querySelectorAll('h2,h3')].map(e=>e.textContent.trim()).filter(Boolean).slice(0,30),robots:d.querySelector('meta[name="robots"]')?.content||'',googlebot:d.querySelector('meta[name="googlebot"]')?.content||'',xRobots:x.headers['x-robots-tag']||'',publisher:d.querySelector('meta[name="publisher"]')?.content||'',schemaTypes:schemas.map(s=>s['@type']),schemaErrors:errors,productName:product?.name||'',productNameMatches:product?product.name===h1:null,brand:product?.brand?.name||'',availability:product?.offers?.availability||'',stockText:(content.match(/Out of Stock|In Stock|Unavailable/i)||[])[0]||'',links:[...new Set([...d.querySelectorAll('a[href^="/product/"]')].map(a=>new URL(a.href,base).pathname))]};
}
(async()=>{
 const found=new Set();let pages=0;
 for(let n=1;n<=6;n++){const x=await get(base+'/laptops'+(n===1?'':'?page='+n));if(x.status!==200)throw Error('catalogue HTTP '+x.status);const row=parse('/laptops?page='+n,x);row.links.forEach(p=>found.add(p));pages=n;if(row.links.length<24)break;await pause(300);}
 const current=[...found]; const paths=[...new Set([...fixed,...historical,...current])]; const rows=[];
 for(const path of paths){try{const x=await get(base+path);if([403,429,503].includes(x.status))throw Error('stop HTTP '+x.status);rows.push(parse(path,x));}catch(e){rows.push({path,error:e.message});if(/stop HTTP/.test(e.message))break;}if(rows.length%10===0)console.log(`${rows.length}/${paths.length}`);await pause(350);}
 fs.writeFileSync(__dirname+'/page-observations.json',JSON.stringify({observedAt:new Date().toISOString(),cataloguePages:pages,historicalCount:historical.length,currentCount:current.length,currentOnly:current.filter(x=>!historical.includes(x)),historicalOnly:historical.filter(x=>!found.has(x)),rows},null,2));
 console.log(JSON.stringify({historical:historical.length,current:current.length,pages,rows:rows.length,errors:rows.filter(x=>x.error).length}));
})().catch(e=>{console.error(e);process.exitCode=1});
