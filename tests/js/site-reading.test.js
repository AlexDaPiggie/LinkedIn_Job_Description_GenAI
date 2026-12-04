const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {read}=require('./helpers.js');
const {info}=require('./pageinfo.js');
const {snapshot}=require('./reading-info.js');
const snapshots=require('./fixtures/reading.json');
for(const before of snapshots) test(`${before.page} keeps its reading content`,()=>{
  assert.deepEqual(snapshot(before.page),before);
  const html=read(before.page),now=info(before.page);
  assert.deepEqual(now.sheets,['front_end/site.css','front_end/pages.css']);
  assert.match(html,/class="crumbs"/);assert.match(html,/<aside>/);
});
test('the shared chrome test covers every index page',()=>{
  const chrome=read('tests/js/site-chrome.test.js');
  assert.ok(chrome.includes("fixtures/reading.json"));
  const listed=new Set(['front_end/index.html','front_end/tools/index.html','front_end/write/index.html',...require('./site-toolpages.test.js').TOOLS.map(t=>`front_end/${t.dir}/index.html`),...require('./fixtures/templates.json').map(t=>t.page),...snapshots.map(t=>t.page)]);
  function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=dir+'/'+entry.name;if(entry.isDirectory())walk(p);else if(entry.name==='index.html')assert.ok(listed.has(p),p);}}
  walk('front_end');
});
