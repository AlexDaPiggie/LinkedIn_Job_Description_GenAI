const test = require("node:test");
const assert = require("node:assert/strict");
const { read } = require("./helpers.js");
test("the directory exposes both audiences and every destination without scripts", () => {
 const html=read("front_end/tools/index.html");
 for(const url of ["/write/","/job-description-bias-checker/","/pay-transparency-checker/","/interview-kit/","/resume-builder/","/resume-job-match/","/headline-about-writer/","/linkedin-post-writer/","/templates/","/how-to-write-a-job-description/"]) assert.ok(html.includes(`href="${url}"`),url);
 assert.equal((html.match(/class="directory-group"/g)||[]).length,2);
 assert.equal((html.match(/class="directory-row"/g)||[]).length,9);
 assert.ok(html.includes("For hiring teams") && html.includes("For job seekers"));
 assert.ok(!html.includes('class="art"'));
 assert.ok(!html.includes('class="finder"'));
});

test("the hub keeps its search engine details", () => {
  const html = read("front_end/tools/index.html");
  assert.ok(html.includes('<link rel="canonical" href="https://www.linkedingenai.com/tools/" />'));
  assert.ok(html.includes('"@type": "BreadcrumbList"'));
  assert.ok(html.indexOf("/pages.css") > html.indexOf("/site.css"));
});
