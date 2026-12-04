const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ROOT, read, ids } = require("./helpers.js");

const SITE = path.join(ROOT, "front_end");
const files = fs.readdirSync(SITE, { recursive: true }).map(String).filter((f) => /\.(html|js)$/.test(f));
const pages = files.filter((f) => f.endsWith(".html"));
const rel = (f) => "front_end/" + f.replace(/\\/g, "/");
const STUBS = { "eval.html": "/#eval", "architecture.html": "/#how" };
const links = (html) => [...html.replace(/<script\b(?![^>]*\bsrc=)[\s\S]*?<\/script>/g, "").matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]);

test("no link points at a page or address that moved", () => {
  const bad = [];
  for (const f of files) {
    if (f in STUBS) continue;
    for (const m of read(rel(f)).matchAll(/(?:href\s*[=:]\s*)["'`](\/#generator|\/\?role=|\/?eval\.html|\/?architecture\.html)[^"'`]*/g)) bad.push(`${f}: ${m[0]}`);
  }
  assert.deepEqual(bad, []);
});

test("every local link and file resolves", () => {
  const bad = [];
  for (const f of pages) {
    for (const link of links(read(rel(f)))) {
      if (/^([a-z]+:|\/\/|#|$)/i.test(link) || link.includes("${")) continue;
      const target = link.split(/[?#]/)[0];
      if (!target || target.startsWith("/api/")) continue;
      let full = target.startsWith("/") ? path.join(SITE, target) : path.join(SITE, path.dirname(f), target);
      if (fs.existsSync(full) && fs.statSync(full).isDirectory()) full = path.join(full, "index.html");
      if (!fs.existsSync(full)) bad.push(`${f}: ${link}`);
    }
  }
  assert.deepEqual(bad, []);
});

test("every /#section link names a section of the landing page", () => {
  const known = new Set(ids(read("front_end/index.html")));
  const bad = [];
  for (const f of pages) {
    for (const link of links(read(rel(f)))) {
      const m = link.match(/^\/#(.+)$/);
      if (m && !known.has(m[1])) bad.push(`${f}: ${link}`);
    }
  }
  assert.deepEqual(bad, []);
});

test("links that mean the generator go to /write/", () => {
  const bad = [];
  for (const f of pages) {
    for (const m of read(rel(f)).matchAll(/<a\b[^>]*href="\/"[^>]*>\s*([^<]*)/g)) {
      if (/generat/i.test(m[1])) bad.push(`${f}: ${m[1].trim()}`);
    }
  }
  assert.deepEqual(bad, []);
});

test("the old evaluation and how it works addresses forward to the landing page", () => {
  for (const [file, target] of Object.entries(STUBS)) {
    const html = read("front_end/" + file);
    assert.ok(html.includes(`url=${target}`), file);
    assert.ok(html.includes(`location.replace("${target}")`), file);
    assert.match(html, /<meta name="robots" content="noindex/);
    assert.ok(new RegExp(`<a [^>]*href="${target}"`).test(html), file);
    assert.ok(html.length < 1500, file);
  }
});

test("the sitemap lists the generator and not the old pages", () => {
  const map = read("front_end/sitemap.xml");
  assert.ok(map.includes("<loc>https://www.linkedingenai.com/write/</loc>"));
  assert.ok(!/eval\.html|architecture\.html/.test(map));
});
