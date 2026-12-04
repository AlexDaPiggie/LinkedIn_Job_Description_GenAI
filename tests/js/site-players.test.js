const test = require("node:test");
const assert = require("node:assert/strict");
const { read, ids, block } = require("./helpers.js");

const html = () => read("front_end/index.html");

test("two players, each with its own drawing", () => {
  assert.equal((html().match(/class="explainer"/g) || []).length, 2);
  for (const [file, id] of [["explainer.js", "exSvgHow"], ["eval-explainer.js", "exSvgEval"]]) {
    assert.ok(ids(html()).has(id));
    assert.ok(read("front_end/" + file).includes(`getElementById("${id}")`));
  }
});

test("players wait until they are near", () => {
  assert.ok(!/<script[^>]+explainer/.test(html()));
  assert.ok(read("front_end/home-eval.js").includes("explainer-engine.js"));
});

test("players use the new blue", () => {
  for (const f of ["explainer-engine.js", "explainer.js", "eval-explainer.js", "explainer.css"]) {
    assert.ok(!/#0a66c2|#073f7a|#eaf3ff/i.test(read("front_end/" + f)), f);
  }
});

test("five steps and three limits are drawn", () => {
  assert.equal((block(html(), "ol", "flow5").match(/class="fn"/g) || []).length, 5);
  assert.equal((html().match(/<article class="lim/g) || []).length, 3);
});

test("on narrow screens the live example shows the draft and score only", () => {
  assert.ok(read("front_end/home.css").includes(".brief,.cursor,.pop{display:none}"));
});
