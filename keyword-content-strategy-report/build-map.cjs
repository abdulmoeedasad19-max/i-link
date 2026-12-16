// Historical baseline generator only. The CSV was manually enriched with
// individual page evidence; refuse to overwrite those verified updates.
throw new Error('Historical generator disabled: it would overwrite the updated keyword map.');
const fs = require('fs');
const data = require('./inventory-observed.json');
const base = 'https://www.ilink.com.pk';
const pages = [
['/','business and IT products','navigational / commercial','all buyers'],
['/laptops','laptops in Pakistan','commercial','laptop buyers'],
['/laptop-rental','laptop rental','transactional','organizations and event teams'],
['/projector-rental','projector rental','transactional','event and business teams'],
['/laptops/student','student laptops','commercial','students'],
['/laptops/business','business laptops','commercial','business buyers'],
['/laptops/office','office laptops','commercial','office teams'],
['/laptops/programming','laptops for programming','commercial','developers'],
['/laptops/gaming','gaming laptops','commercial','gamers'],
...['50000','75000','100000','150000'].map(n=>[`/laptops/under-${n}`,`laptops under ${n} PKR`,'commercial','budget buyers'])
];
const header=['preferred_url','page_type','primary_theme','secondary_theme','primary_intent','supporting_intent','audience','geography','journey','evidence','demand','difficulty','confidence','quality','action','conversion','overlap','status'];
const rows=pages.map(([path,theme,intent,aud])=>[base+path,path==='/'?'homepage':path.includes('rental')?'rental':'laptop listing',theme,'compare specifications and suitability',intent,'informational',aud,'Pakistan candidate; confirm rental coverage','comparison / decision','local source and historical GSC export','historical query impressions where available; otherwise unmeasured','qualitative: broad terms high; specific terms uncertain','medium for intent; low for demand','existing content; individual page review incomplete',path==='/laptops'?'improved memory and storage guidance; retain and monitor':'review for accuracy and intent; retain','browse or request quote','related pages are complementary; harm unverified',path==='/laptops'?'implemented locally':'future review']);
for(const p of data) rows.push([base+p.path,'product',p.path.split('/').pop().replace(/-/g,' '),'listed configuration; availability and condition','transactional','commercial', 'model-specific laptop buyers','Pakistan candidate; delivery terms to confirm','decision','live laptop catalogue snapshot 2026-12-16','unmeasured','qualitative: specific query; competition unverified','medium for listing identity; low for demand','product detail content not individually checked','verify model, configuration, condition and description against record','view listing and purchase if available','similar configurations and protected duplicate pairs require review','inventory observed; content review outstanding']);
const csv = v => '"'+String(v).replace(/"/g,'""')+'"';
fs.writeFileSync(__dirname+'/keyword-map.csv',[header,...rows].map(r=>r.map(csv).join(',')).join('\n')+'\n');
console.log(`${rows.length} mapped paths`);
