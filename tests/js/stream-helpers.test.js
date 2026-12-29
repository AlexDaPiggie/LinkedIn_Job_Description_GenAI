const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function loadSiteHelpers() {
  const source = fs.readFileSync(path.join(__dirname, "../../front_end/site.js"), "utf8");
  const idx = source.indexOf("window.readSSE =");
  assert.ok(idx !== -1, "window.readSSE helper must exist in site.js");
  const snippet = source.slice(idx);
  const context = {
    window: {},
    matchMedia: () => ({ matches: true }),
    setTimeout,
    clearTimeout,
    TextDecoder,
  };
  vm.runInNewContext(snippet, context);
  return context.window;
}

test("parsePartialJson handles incomplete strings, escapes, code fences, and arrays", () => {
  const { parsePartialJson } = loadSiteHelpers();

  const normalize = (value) => JSON.parse(JSON.stringify(value));

  assert.equal(parsePartialJson("not json yet"), null);

  assert.deepEqual(
    normalize(parsePartialJson('```json\n{"post": "Hello\\nworld')),
    { post: "Hello\nworld" },
  );

  assert.deepEqual(
    normalize(parsePartialJson('{"post": "trailing escape \\')),
    { post: "trailing escape " },
  );

  assert.deepEqual(
    normalize(parsePartialJson('{"headlines": ["First", "Sec')),
    { headlines: ["First", "Sec"] },
  );

  assert.deepEqual(
    normalize(parsePartialJson('{"role": "Engineer", "questions": [{"skill": "Python", "question": "Tell me')),
    { role: "Engineer", questions: [{ skill: "Python", question: "Tell me" }] },
  );

  assert.deepEqual(
    normalize(parsePartialJson('{"title": "Dev", "responsibilities": ["Build"], "empty_key": ')),
    { title: "Dev", responsibilities: ["Build"] },
  );
});

test("readSSE parses multi-chunk SSE frames and flushes trailing buffer", async () => {
  const { readSSE } = loadSiteHelpers();
  const chunks = [
    'data: {"event":"chunk","data":"Hel"}\n\n',
    'data: {"event":"ch',
    'unk","data":"lo"}\n\ndata: {"event":"done","post":"Hello"}',
  ];
  let i = 0;
  const encoder = new TextEncoder();
  const response = {
    body: {
      getReader() {
        return {
          async read() {
            if (i >= chunks.length) return { done: true, value: undefined };
            const value = encoder.encode(chunks[i++]);
            return { done: false, value };
          },
        };
      },
    },
  };

  const events = [];
  await readSSE(response, (ev) => events.push(ev));
  assert.deepEqual(JSON.parse(JSON.stringify(events)), [
    { event: "chunk", data: "Hel" },
    { event: "chunk", data: "lo" },
    { event: "done", post: "Hello" },
  ]);
});
