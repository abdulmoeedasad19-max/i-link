// Read-only HTTP rendering checks; no forms submitted and no cart modified.
const http = require('http');
const { JSDOM } = require('../frontend/node_modules/jsdom');
const checks = [
  ['/laptops', 'RAM supports the programs', '/laptop-rental'],
  ['/laptops/student', 'operating system required by your institution'],
  ['/laptops/programming', 'development tools are compatible'],
  ['/laptop-rental', 'required software, operating system or accessories'],
  ['/projector-rental', 'Source device and connection ports'],
  ['/business/quotation'], ['/cart'], ['/checkout']
];
async function get(path) { return new Promise((resolve,reject) => {
  const r=http.get({hostname:'127.0.0.1',port:3217,path,timeout:25000},res=>{let s='';res.setEncoding('utf8');res.on('data',x=>s+=x);res.on('end',()=>resolve({status:res.statusCode,html:s,location:res.headers.location}));});
  r.on('timeout',()=>r.destroy(Error('timeout')));r.on('error',reject);
}); }
(async()=>{for(const [path,needle,href] of checks) {try {const r=await get(path);const d=new JSDOM(r.html).window.document;const found=!needle || d.body.textContent.includes(needle);const linked=!href || !![...d.querySelectorAll('a[href]')].find(a=>a.getAttribute('href')===href);console.log(JSON.stringify({path,status:r.status,location:r.location,content:found,link:linked}));}catch(e){console.log(JSON.stringify({path,error:e.message}));}}})();
