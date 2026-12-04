const test = require('node:test');
const assert = require('node:assert/strict');
const {read,ids} = require('./helpers.js');
const {info} = require('./pageinfo.js');
const snapshots = require('./fixtures/templates.json');
const {payBar} = require('../../front_end/templates/hub.js');

test('pay bars use the first amount and the largest amount',()=>{
  assert.deepEqual(payBar('$130,000 - $175,000 / year'),{left:50,width:25});
  assert.deepEqual(payBar('$60,000 base + $30,000 OTE ($90,000 total)'),{left:(20000/180000)*100,width:(30000/180000)*100});
  assert.deepEqual(payBar('$10,000 - $300,000'),{left:0,width:100});
  assert.deepEqual(payBar('$10,000 - $58,000'),{left:0,width:10});
  assert.deepEqual(payBar('$230,000 - $260,000'),{left:100,width:0});
  assert.equal(payBar('Competitive'),null);
});
for(const before of snapshots) test(`${before.page} keeps its template and search details`,()=>{
  const html=read(before.page), now=info(before.page);
  assert.equal(now.title,before.title);assert.equal(now.canonical,before.canonical);
  assert.deepEqual([...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1])),before.jsonld);
  for(const h of before.headings) assert.ok(now.headings.includes(h),h);
  if(before.jd){
    assert.equal(html.match(/<div[^>]*id="jdContentText"[^>]*>([\s\S]*?)<\/div>/)[1].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(),before.jd);
    assert.ok(ids(html).has(before.copy));
    assert.match(html,/href="\/write\/\?role=/);
  }
  assert.ok(now.sheets.includes('front_end/site.css'));
  assert.ok(now.sheets.includes('front_end/pages.css'));
});
