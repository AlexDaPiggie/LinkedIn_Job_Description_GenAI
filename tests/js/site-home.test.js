const test = require("node:test");
const assert = require("node:assert/strict");
const { read, ids } = require("./helpers.js");

const html = () => read("front_end/index.html");

test("search tags and structured data stay on /", () => {
  for (const s of ["G-N9XPSF6SR2", '<link rel="canonical" href="https://www.linkedingenai.com/" />', "<title>LinkedIn Job Description Generator | AI LinkedIn JD Writer</title>"]) assert.ok(html().includes(s), s);
  const ld = JSON.parse(html().match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld["@graph"].find((g) => g["@type"] === "FAQPage").mainEntity.length, 4);
});

test("home headings and search text stay on /", () => {
  const text = html().replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
  for (const s of ["LinkedIn job description generator", "How Our LinkedIn Job Description Generator & JD Writer Works", "Guided Role Intake", "Real-Time AI Generation", "Refine, Copy & Export", "Everything You Need to Know", "What is the LinkedIn Job Description Generator & JD Writer?", "How do you keep the draft accurate?", "Can I export my job description to Microsoft Word or Google Docs?", "Can I refine the generated draft?", "Free LinkedIn Job Description Templates"]) {
    assert.ok(text.replace(/ +([?.,])/g, "$1").includes(s), s);
  }
});

test("sections exist, no number panel, forwarding runs first", () => {
  for (const id of ["features", "demo", "how", "limits", "eval", "tools", "price", "compare", "faq", "templates", "authors"]) assert.ok(ids(html()).has(id), id);
  assert.ok(!html().includes("questionRail"));
  assert.ok(html().indexOf('src="/forward.js"') > 0);
  assert.ok(html().indexOf('src="/forward.js"') < html().indexOf("<link"));
});

test("role boxes send the role to /write/", () => {
  assert.ok((html().match(/<form[^>]+action="\/write\/"/g) || []).length >= 2);
  assert.ok(html().includes('name="role"'));
});

test("nothing is hidden when scripts do not run", () => {
  const css = read("front_end/site.css") + read("front_end/home.css");
  for (const rule of css.match(/[^{}]+\{[^{}]*opacity:\s*0[;}][^{}]*/g) || []) {
    const sel = rule.split("{")[0];
    if (/\.rv|\.up1|\.in\b/.test(sel)) assert.match(sel, /\.js\b/, sel.trim());
  }
});
