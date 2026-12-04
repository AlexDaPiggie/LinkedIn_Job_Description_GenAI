const test = require("node:test");
const assert = require("node:assert/strict");
const { read } = require("./helpers.js");
const { cardMatches } = require("../../front_end/tools/hub.js");

test("search ignores case and spaces, filters narrow by group", () => {
  const card = { text: "Pay transparency checker", group: "hiring" };
  assert.equal(cardMatches("PAY", "all", card), true);
  assert.equal(cardMatches("  ", "all", card), true);
  assert.equal(cardMatches("", "seekers", card), false);
  assert.equal(cardMatches("resume", "hiring", card), false);
});

test("the hub links to every tool and shows each card without scripts", () => {
  const html = read("front_end/tools/index.html");
  for (const link of ["/write/", "/job-description-bias-checker/", "/pay-transparency-checker/", "/interview-kit/", "/templates/", "/how-to-write-a-job-description/", "/resume-builder/", "/headline-about-writer/", "/resume-job-match/", "/linkedin-post-writer/"]) {
    assert.ok(new RegExp(`class="tcard[^"]*"[^>]*href="${link}"`).test(html), link);
  }
  assert.equal((html.match(/class="tcard/g) || []).length, 10);
  assert.ok(!/class="tcard[^>]*\shidden/.test(html));
  assert.ok(html.includes("No tool matches that. Clear the search to see all."));
  assert.ok(html.includes('src="/tools/hub.js'));
});

test("the hub keeps its search engine details", () => {
  const html = read("front_end/tools/index.html");
  assert.ok(html.includes('<link rel="canonical" href="https://www.linkedingenai.com/tools/" />'));
  assert.ok(html.includes('"@type": "BreadcrumbList"'));
  assert.ok(html.indexOf("/pages.css") > html.indexOf("/site.css"));
});
