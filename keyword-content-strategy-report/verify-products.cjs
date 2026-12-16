// Read-only, paced public HTTPS retrieval; no credentials or form submissions.
const fs = require('fs');
const https = require('https');
const { JSDOM } = require('../frontend/node_modules/jsdom');
const inventory = require('./inventory-observed.json');
const wait = ms => new Promise(r => setTimeout(r, ms));
function get(url, n = 0) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    if (u.protocol !== 'https:' || !['www.ilink.com.pk','ilink.com.pk'].includes(u.hostname)) return reject(Error('unexpected destination'));
    const req = https.get(u, {headers: {'User-Agent': 'iLink-Content-Review/1.0'}}, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && n < 4) {
        res.resume(); return resolve(get(new URL(res.headers.location,u).href, n+1));
      }
      let html = ''; res.setEncoding('utf8'); res.on('data', x => html += x); res.on('end', () => resolve({status:res.statusCode,url:u.href,html}));
    });
    req.setTimeout(20000,()=>req.destroy(Error('timeout'))); req.on('error',reject);
  });
}
(async()=>{
  const rows=[];
  for(const {path} of inventory) {
    try {
      const x=await get('https://ilink.com.pk'+path);
      if ([403,429,503].includes(x.status)) { console.log(`Stopped: HTTP ${x.status} at ${path}`); break; }
      const d=new JSDOM(x.html).window.document;
      const schema=[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>{try {return [JSON.parse(s.textContent)];} catch {return []}}).find(j=>j['@type']==='Product');
      const main=d.querySelector('main') || d.body;
      const text=main.textContent.replace(/\s+/g,' ').trim();
      rows.push({path,status:x.status,final:x.url,canonical:d.querySelector('link[rel="canonical"]')?.href||null,h1:d.querySelector('h1')?.textContent.trim()||null,productName:schema?.name||null,brand:typeof schema?.brand==='object'?schema.brand?.name:schema?.brand||null,description:schema?.description||d.querySelector('meta[name="description"]')?.content||null,availability:schema?.offers?.availability||null,condition:schema?.offers?.itemCondition||null,visibleStock:(text.match(/Out of Stock|In Stock|Unavailable/i)||[])[0]||null});
    } catch(e) { rows.push({path,error:e.message}); }
    fs.writeFileSync(__dirname+'/product-verification.json',JSON.stringify(rows,null,2));
    console.log(`${rows.length}/${inventory.length}`);
    await wait(700);
  }
})().catch(e=>{console.error(e.message);process.exitCode=1});
