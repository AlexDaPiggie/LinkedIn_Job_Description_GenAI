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
  assert.deepEqual(now.sheets,['front_end/site.css','front_end/pages.css','front_end/theme.css','front_end/inner-polish.css']);
  assert.match(html,/class="crumbs"/);assert.match(html,/<aside>/);
});
test('the shared chrome test covers every index page',()=>{
  const listed=new Set([...require('./site-pages.js'),'front_end/write/index.html']);
  function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=dir+'/'+entry.name;if(entry.isDirectory())walk(p);else if(entry.name==='index.html')assert.ok(listed.has(p),p);}}
  walk('front_end');
});
