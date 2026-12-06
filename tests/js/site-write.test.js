const test = require("node:test");
const assert = require("node:assert/strict");
const { read, ids } = require("./helpers.js");

const page = () => read("front_end/write/index.html");
const scripts = read("front_end/app.js") + read("front_end/features.js");
// asked for by the scripts, absent from the old home page too
const OPTIONAL = new Set(["triggerUploadBtn"]);
const REMOVED = new Set(["authorsView", "authorsGrid"]);
const KEYS_BEFORE = ["RailPinned", "AccessToken", "Answers", "Draft", "Markdown", "Settings", "Pay"]
  .map((k) => "linkedinJobGenerator" + k).sort();

test("/write/ has every element the scripts ask for", () => {
  const asked = [...scripts.matchAll(/(?:querySelector\(\s*["'`]#|getElementById\(\s*["'`])([A-Za-z][\w-]*)/g)].map((m) => m[1]);
  const have = ids(page());
  assert.deepEqual([...new Set(asked)].filter((id) => !have.has(id) && !OPTIONAL.has(id) && !REMOVED.has(id)), []);
});

test("/write/ loads its files from the site root", () => {
  for (const m of page().matchAll(/<(?:script|link|img)[^>]+(?:src|href)="([^"]+)"/g)) assert.match(m[1], /^(\/|https:|data:)/);
});

test("/write/ keeps the number panel and has its own address", () => {
  assert.ok(ids(page()).has("questionRail"));
  assert.match(page(), /<link rel="canonical" href="https:\/\/www\.linkedingenai\.com\/write\/"/);
  assert.match(page(), /<span class="glass-word" data-glass="Job">Job<\/span>/);
});

test("saved work keeps its storage keys", () => {
  const keys = (src) => [...src.matchAll(/_STORAGE_KEY\s*=\s*"([^"]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(keys(read("front_end/app.js")), KEYS_BEFORE);
  assert.ok(read("front_end/features.js").includes('"linkedinJobGeneratorVersions"'));
});

test("/write/ takes the new look on top of its own styles", () => {
  const at = (file) => page().indexOf(`href="${file}`);
  assert.ok(at("/styles.css") > 0);
  assert.ok(at("/site.css") > at("/styles.css"));
  assert.ok(at("/write/write.css") > at("/site.css"));
  assert.ok(page().includes('src="/site.js'));
});
