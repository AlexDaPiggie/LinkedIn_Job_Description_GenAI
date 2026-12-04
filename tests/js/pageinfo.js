// What a page must keep when it moves to the new look.
const fs = require("node:fs");
const path = require("node:path");
const { ROOT, read, ids } = require("./helpers.js");

const body = (html) => html.slice(html.indexOf("<body")).replace(/<footer[\s\S]*?<\/footer>/g, "").replace(/<script[\s\S]*?<\/script>/g, "");
const text = (html) => html.replace(/<span class="(?:J|gradient-letter)">J<\/span>/g, "J").replace(/<[^>]+>/g, " ").replace(/&rarr;|→/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const href = (src) => src.split("?")[0];

const localPath = (page, url) => url.startsWith("/") ? "front_end" + href(url) : path.posix.join(path.posix.dirname(page), href(url));
const sheets = (page, html) => [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g)]
  .map((m) => m[0].match(/href="([^"]*)"/)[1]).filter((u) => !u.startsWith("http")).map((u) => localPath(page, u));
const scripts = (html) => [...html.matchAll(/<script[^>]*\ssrc="([^"]*)"/g)].map((m) => href(m[1]))
  .filter((u) => !u.includes("googletagmanager") && u !== "/site.js");

// Class names that the page's own scripts put on the elements they create.
function scriptClasses(page, html) {
  const own = scripts(html).filter((u) => !u.startsWith("http")).map((u) => read(localPath(page, u)));
  own.push(...[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]));
  const found = new Set();
  for (const code of own) {
    for (const re of [/className\s*=\s*["`]([\w\- ]+)["`]/g, /\bel\(\s*"\w+"\s*,\s*["`]([\w\- ]+)["`]/g, /class="([\w\- ]+)"/g, /classList\.(?:add|toggle)\("([\w-]+)"/g]) {
      for (const m of code.matchAll(re)) m[1].split(/\s+/).filter(Boolean).forEach((c) => found.add(c));
    }
  }
  return [...found].sort();
}

const hasRule = (css, name) => new RegExp("\." + name + "(?![\w-])").test(css);

function info(page) {
  const html = read(page);
  const css = sheets(page, html).filter((f) => fs.existsSync(path.join(ROOT, f))).map(read).join("\n");
  return {
    ids: [...ids(body(html))].sort(),
    title: html.match(/<title>([\s\S]*?)<\/title>/)[1],
    canonical: html.match(/<link rel="canonical" href="([^"]*)"/)[1],
    jsonld: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.stringify(JSON.parse(m[1]))).join("").length,
    headings: [...body(html).matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => `h${m[1]} ${text(m[2])}`).sort(),
    scripts: scripts(html),
    styled: scriptClasses(page, html).filter((c) => hasRule(css, c)),
    sheets: sheets(page, html),
    allScriptClasses: scriptClasses(page, html),
    css,
  };
}

module.exports = { info, hasRule };
