const fs = require('fs');
const pages = require('./product-verification.json');
const old = require('../db-export.json');
const rows = [];
for (const p of pages) {
  // The previously documented invalid listing is deferred outside this task.
  if (p.path === '/product/dell-xps-13-9310') continue;
  const gaps = [], values = [], questions = [];
  if (!p.condition) {
    const slug = p.path.split('/').pop();
    const record = old.product.find(x => x.slug === slug);
    const tags = record?.tags || [];
    const hint = tags.filter(x => /used|refurbished|\bnew\b/i.test(x));
    gaps.push('Current individual condition');
    values.push(`No itemCondition in observed Product JSON-LD; historical export tags: ${hint.length ? hint.join('; ') : 'none found'}`);
    questions.push('Confirm current item condition (new, used or refurbished) against current record and physical item.');
  }
  if ((p.description || '').toLowerCase().includes('fully tested')) {
    gaps.push('Scope of testing; sanitation, original charger and quality-assurance claims');
    values.push('Published: fully tested and sanitized, includes original charger, verified quality assurance. Owner confirms each laptop is tested; other details are unconfirmed.');
    questions.push('Confirm the stated additional claims for this listing or provide corrected product copy; general pre-sale testing is already confirmed.');
  }
  if (gaps.length) rows.push([p.productName, p.final, gaps.join(' | '), values.join(' | '), questions.join(' | ')]);
}
const csv = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
fs.writeFileSync(__dirname + '/unresolved-product-facts.csv', [['Product name','Product URL','Missing or questionable information','Existing published value and evidence','Required owner confirmation'], ...rows].map(row => row.map(csv).join(',')).join('\n') + '\n');
console.log(`Unresolved rows: ${rows.length}; condition gaps: ${pages.filter(p => !p.condition).length}; additional description claims: ${pages.filter(p => (p.description || '').toLowerCase().includes('fully tested')).length}`);
