const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('../frontend/node_modules/typescript');

test('shared storefront source does not claim reseller authorization or universal official warranty', () => {
  const forbidden = /\bauthorized reseller\b|\bauthorized brands\b|\bauthorized distribution\b|\bofficial manufacturer warrant(?:y|ies)\b|\bofficial warrant(?:y|ies)\b|\bwarranty[- ]backed\b/i;
  function check(dir) {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const path = `${dir}/${item.name}`;
      if (item.isDirectory()) check(path);
      else if (/\.(ts|tsx)$/.test(item.name)) assert.doesNotMatch(fs.readFileSync(path, 'utf8'), forbidden, path);
    }
  }
  check('frontend/src/app/(storefront)');
  check('frontend/src/components/sections');
  for (const file of ['frontend/src/lib/faq-data.ts', 'frontend/src/lib/site-config.ts', 'frontend/src/app/api/feed.xml/route.ts']) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), forbidden, file);
  }
});

test('FAQ structured data reflects the same product-specific warranty guidance as visible content', () => {
  const source = fs.readFileSync('frontend/src/lib/faq-data.ts', 'utf8');
  const exportsObject = {};
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  vm.runInNewContext(code, { exports: exportsObject });
  const faq = exportsObject.faqs.find(item => item.question === 'What warranty applies to your products?');
  assert(faq);
  assert.match(faq.answer, /vary by product/i);
  assert.match(faq.answer, /new, used or refurbished/i);
  const structured = exportsObject.buildFaqJsonLd(exportsObject.faqs);
  assert.equal(structured['@type'], 'FAQPage');
  const question = structured.mainEntity.find(item => item.name === faq.question);
  assert.equal(question.acceptedAnswer.text, faq.answer);
});

test('existing eligibility wording and product-specific warranty guidance remain visible', () => {
  const returns = fs.readFileSync('frontend/src/components/sections/return-request-section.tsx', 'utf8');
  const policy = fs.readFileSync('frontend/src/app/(storefront)/policies/warranty/page.tsx', 'utf8');
  const product = fs.readFileSync('frontend/src/app/(storefront)/product/[slug]/page.tsx', 'utf8');
  assert.match(returns, /7 days of delivery for eligible unused products/);
  assert.match(policy, /Warranty coverage varies by product/);
  assert.match(product, /Warranty coverage varies by product/);
  const text = policy.replace(/\s+/g, ' ');
  assert.match(text, /Applicable warranty terms are documented on the purchase invoice\./);
  assert.match(text, /contact i\.Link&apos;s support team first\./);
  assert.match(text, /Where a manufacturer warranty applies, we will guide you through the relevant claim process\./);
  assert.match(text, /including defects reported after seven days, are reviewed case by case/);
  assert.match(text, /customer rights or existing obligations\./);
  assert.match(policy, /lastUpdated="August 20, 2026"/);
  for (const exclusion of ['Damage caused by misuse, accidents, or unauthorized repair attempts.', 'Normal wear and tear.', 'Products purchased outside of i.Link Systems &amp; Solutions.']) assert(policy.includes(exclusion));
});
