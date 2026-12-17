const { test } = require('node:test');
const assert = require('node:assert/strict');
const DOMPurify = require('../frontend/node_modules/isomorphic-dompurify');
const { JSDOM } = require('../frontend/node_modules/jsdom');
const visible = (input) => new JSDOM(`<body>${DOMPurify.sanitize(input)}</body>`).window.document.body.textContent.replace(/\s+/g,' ').trim();
const jsonDescription = (input) => JSON.parse(JSON.stringify({description:input})).description;
test('ordinary text and markup preserve the same customer facts', () => {
  for (const [source, expected] of [['16 GB RAM and 512 GB SSD','16 GB RAM and 512 GB SSD'],['<p>16 GB RAM &amp; 512 GB SSD</p>','16 GB RAM & 512 GB SSD'],['','']]) {
    assert.equal(visible(source),expected); assert.equal(jsonDescription(source),source);
  }
});
test('sanitizer removes synthetic hidden claim that remains in JSON-LD input', () => {
  const source='<p>16 GB RAM</p><script>Lifetime warranty included</script>';
  assert.equal(visible(source),'16 GB RAM');
  assert.match(jsonDescription(source),/Lifetime warranty included/);
});
