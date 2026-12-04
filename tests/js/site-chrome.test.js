const test = require("node:test");
const assert = require("node:assert/strict");
const { read, block } = require("./helpers.js");

const PAGES = ["front_end/index.html", "front_end/tools/index.html", ...["job-description-bias-checker", "resume-job-match", "pay-transparency-checker", "headline-about-writer", "interview-kit", "linkedin-post-writer", "resume-builder"].map((d) => `front_end/${d}/index.html`)]; // every migrated page is listed here
PAGES.push(...require('./fixtures/templates.json').map(p=>p.page));
PAGES.push(...require('./fixtures/reading.json').map(p=>p.page));
const norm = (h) => h.replace(/ aria-current="page"/g, "").replace(/\s+/g, " ").trim();
const header = (p) => norm(block(read(p), "header", "top"));

test("every page carries the same header and footer", () => {
  const foot = (p) => norm(read(p).match(/<footer[\s\S]*<\/footer>/)[0]);
  for (const p of PAGES) {
    assert.equal(header(p), header(PAGES[0]), p);
    assert.equal(foot(p), foot(PAGES[0]), p);
  }
});

test("header links, including Authors, sit behind a menu button on phones", () => {
  const h = header(PAGES[0]);
  for (const l of ["/tools/", "/templates/", "/#price", "/#how", "/#eval", "/#authors", "/write/?signin=1", "/write/"]) assert.ok(h.includes(`href="${l}"`), l);
  assert.match(h, /<button[^>]+class="menu"[^>]+aria-expanded="false"/);
});

test("the glass J keeps the launched rules", () => {
  const rules = (css, name) => {
    const n = `\\${name}`;
    const re = new RegExp(`${n}(?:::before|::after)?(?:,\\s*${n}::after)? \\{[^}]*\\}`, "g");
    return [...css.matchAll(re)].map((m) => m[0].split(name).join(".X").replace(/\s+/g, " "));
  };
  const launched = rules(read("front_end/styles.css"), ".gradient-letter").slice(0, 4);
  assert.equal(launched.length, 4);
  const shared = rules(read("front_end/site.css"), ".J");
  for (const rule of launched) assert.ok(shared.includes(rule), rule.slice(0, 40));
});

test("the generator shares the menu and the footer columns", () => {
  const page = read("front_end/write/index.html");
  const home = read(PAGES[0]);
  const nav = (h) => norm(h.match(/<nav aria-label="Main"[\s\S]*?<\/nav>/)[0]);
  assert.equal(nav(page), nav(home));
  assert.equal(norm(block(page, "div", "cols")), norm(block(home, "div", "cols")));
  const head = block(page, "header", "top");
  for (const id of ["headerAuth", "signInBtn", "userProfile", "userUsername", "signOutBtn"]) assert.ok(head.includes(`id="${id}"`), id);
  assert.ok(!head.includes("Write a job post"));
  assert.match(head, /<button[^>]+class="menu"/);
});
